import { z } from "zod";
import { and, asc, eq, gt } from "drizzle-orm";
import { Hono } from "hono";
import { requireAdmin, requireUser } from "../middleware/auth";
import { getDb } from "../db";
import { guideComments, users } from "../db/schema";
import type { AppEnv } from "../types";

const bodySchema = z.object({
  body: z.string().trim().min(2).max(2000),
  parentId: z.string().min(1).max(64).optional(),
});

const commentResponse = {
  id: guideComments.id,
  guideSlug: guideComments.guideSlug,
  userId: guideComments.userId,
  parentId: guideComments.parentId,
  body: guideComments.body,
  createdAt: guideComments.createdAt,
  authorName: users.name,
  authorRole: users.role,
};

type CommentRow = {
  id: string;
  guideSlug: string;
  userId: string;
  parentId: string | null;
  body: string;
  createdAt: Date | null;
  authorName: string | null;
  authorRole: "buyer" | "seller" | "dealer" | "admin";
  status: "approved" | "hidden";
};

function displayName(
  name: string | null,
  role: string,
): string | null {
  return name?.trim() ? name.trim() : null;
}

export const guidesRoute = new Hono<AppEnv>();

// Public: approved comments for a guide, threaded client-side
guidesRoute.get("/:slug/comments", async (c) => {
  const slug = c.req.param("slug");
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) {
    return c.json({ error: "invalid_slug" }, 400);
  }

  const db = getDb(c.env);
  const rows = (await db
    .select(commentResponse)
    .from(guideComments)
    .innerJoin(users, eq(users.id, guideComments.userId))
    .where(
      and(
        eq(guideComments.guideSlug, slug),
        eq(guideComments.status, "approved"),
      ),
    )
    .orderBy(asc(guideComments.createdAt))
    .all()) as unknown as CommentRow[];

  const total = rows.length;
  const threads = rows.filter((row) => row.parentId === null);

  return c.json({
    items: threads.map((thread) => ({
      id: thread.id,
      body: thread.body,
      createdAt: thread.createdAt ? Math.floor(thread.createdAt.getTime() / 1000) : null,
      author: {
        name: displayName(thread.authorName, thread.authorRole),
        role: thread.authorRole,
      },
      replies: rows
        .filter((row) => row.parentId === thread.id)
        .map((reply) => ({
          id: reply.id,
          body: reply.body,
          createdAt: reply.createdAt ? Math.floor(reply.createdAt.getTime() / 1000) : null,
          author: {
            name: displayName(reply.authorName, reply.authorRole),
            role: reply.authorRole,
          },
        })),
    })),
    total,
  });
});

// Only signed-in users (buyer/seller/dealer/admin) can comment
guidesRoute.post("/:slug/comments", requireUser, async (c) => {
  const slug = c.req.param("slug");
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) {
    return c.json({ error: "invalid_slug" }, 400);
  }

  const parsed = bodySchema.safeParse(await c.req.json());
  if (!parsed.success) {
    return c.json({ error: "invalid_body" }, 400);
  }

  const db = getDb(c.env);
  const userId = c.get("userId");

  // Cheap flood guard: max 1 comment per user per 30 seconds
  const [recent] = await db
    .select({ id: guideComments.id })
    .from(guideComments)
    .where(
      and(
        eq(guideComments.userId, userId),
        gt(guideComments.createdAt, new Date(Date.now() - 30_000)),
      ),
    )
    .limit(1);
  if (recent) {
    return c.json({ error: "slow_down" }, 429);
  }

  let parentId: string | null = null;
  if (parsed.data.parentId) {
    const [parent] = await db
      .select({ id: guideComments.id, userId: guideComments.userId })
      .from(guideComments)
      .where(
        and(
          eq(guideComments.id, parsed.data.parentId),
          eq(guideComments.guideSlug, slug),
          eq(guideComments.status, "approved"),
        ),
      )
      .limit(1);
    if (!parent) return c.json({ error: "parent_not_found" }, 404);
    parentId = parent.id;
  }

  const [user] = await db
    .select({ name: users.name, bannedAt: users.bannedAt })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  if (!user || user.bannedAt) {
    return c.json({ error: "forbidden" }, 403);
  }

  const id = crypto.randomUUID();
  const createdAt = new Date();
  await db.insert(guideComments).values({
    id,
    guideSlug: slug,
    userId,
    parentId,
    body: parsed.data.body,
    createdAt,
  });

  return c.json(
    {
      id,
      body: parsed.data.body,
      parentId,
      createdAt: Math.floor(createdAt.getTime() / 1000),
    },
    201,
  );
});

// Admin moderation
guidesRoute.delete(
  "/:slug/comments/:commentId",
  requireAdmin,
  async (c) => {
    const slug = c.req.param("slug");
    const commentId = c.req.param("commentId");

    const db = getDb(c.env);
    const [comment] = await db
      .select({ id: guideComments.id, status: guideComments.status })
      .from(guideComments)
      .where(
        and(
          eq(guideComments.id, commentId),
          eq(guideComments.guideSlug, slug),
        ),
      )
      .limit(1);
    if (!comment) return c.json({ error: "not_found" }, 404);

    await db
      .update(guideComments)
      .set({ status: comment.status === "approved" ? "hidden" : "approved" })
      .where(eq(guideComments.id, commentId));

    return c.json({ id: commentId, status: comment.status === "approved" ? "hidden" : "approved" });
  },
);
