import {
  and,
  asc,
  desc,
  eq,
  inArray,
  isNull,
  like,
  ne,
  or,
  sql,
  type SQL,
} from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";
import { getDb } from "../db";
import {
  conversationReports,
  conversations,
  dealers,
  listingImages,
  listings,
  messages,
  reports,
  users,
} from "../db/schema";
import { deleteMediaKeys, imageUrls } from "../lib/media";
import { withoutListingLocation } from "../lib/privacy";
import { requireAdmin } from "../middleware/auth";
import type { AppEnv, ListingImageResponse } from "../types";

export const adminRoute = new Hono<AppEnv>();

adminRoute.use("*", requireAdmin);

const reviewSchema = z.object({
  action: z.enum(["approve", "reject"]),
  reason: z.string().trim().max(500).optional(),
});

const reportActionSchema = z.object({
  action: z.enum(["resolve", "dismiss"]),
});

const REVIEWABLE_STATUSES = ["pending_review", "active", "rejected"] as const;
type ReviewableStatus = (typeof REVIEWABLE_STATUSES)[number];

const statusQuerySchema = z.object({
  status: z.enum(REVIEWABLE_STATUSES).default("pending_review"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

const removeListingSchema = z.object({
  reason: z.string().trim().max(500).optional(),
});

const userQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

const userActionSchema = z.object({
  action: z.enum(["ban", "unban"]),
});

function toIsoSeconds(value: Date | null): number | null {
  return value ? Math.floor(value.getTime() / 1000) : null;
}

async function purgeListingMedia(
  env: AppEnv["Bindings"],
  db: ReturnType<typeof getDb>,
  listingIds: string[],
): Promise<void> {
  if (listingIds.length === 0) return;

  const images = await db
    .select({ r2Key: listingImages.r2Key })
    .from(listingImages)
    .where(inArray(listingImages.listingId, listingIds));

  await deleteMediaKeys(
    env,
    images.map((image) => image.r2Key),
  );
  await db
    .delete(listingImages)
    .where(inArray(listingImages.listingId, listingIds));
}

async function imagesByListing(
  env: AppEnv["Bindings"],
  db: ReturnType<typeof getDb>,
  ids: string[],
): Promise<Map<string, ListingImageResponse[]>> {
  const map = new Map<string, ListingImageResponse[]>();
  if (ids.length === 0) return map;

  const rows = await db
    .select()
    .from(listingImages)
    .where(inArray(listingImages.listingId, ids))
    .orderBy(asc(listingImages.sortOrder));

  for (const image of rows) {
    const list = map.get(image.listingId) ?? [];
    list.push({
      id: image.id,
      sortOrder: image.sortOrder,
      ...imageUrls(env, image.r2Key),
    });
    map.set(image.listingId, list);
  }
  return map;
}

adminRoute.get("/stats", async (c) => {
  const db = getDb(c.env);
  const [listingStats] = await db
    .select({
      pending: sql<number>`sum(case when ${listings.status} = 'pending_review' then 1 else 0 end)`,
      active: sql<number>`sum(case when ${listings.status} = 'active' then 1 else 0 end)`,
      rejected: sql<number>`sum(case when ${listings.status} = 'rejected' then 1 else 0 end)`,
    })
    .from(listings);

  const [reportStats] = await db
    .select({ open: sql<number>`count(*)` })
    .from(reports)
    .where(eq(reports.status, "open"));

  return c.json({
    pending: Number(listingStats?.pending ?? 0),
    active: Number(listingStats?.active ?? 0),
    rejected: Number(listingStats?.rejected ?? 0),
    openReports: Number(reportStats?.open ?? 0),
  });
});

adminRoute.get("/listings", async (c) => {
  const parsed = statusQuerySchema.safeParse(c.req.query());
  if (!parsed.success) {
    return c.json(
      { error: "invalid_query", issues: parsed.error.flatten() },
      400,
    );
  }

  const { status, page, limit } = parsed.data;
  const db = getDb(c.env);
  const where: SQL = eq(listings.status, status as ReviewableStatus);

  const [countRow] = await db
    .select({ count: sql<number>`count(*)` })
    .from(listings)
    .where(where);

  const rows = await db
    .select({
      id: listings.id,
      sellerId: listings.sellerId,
      title: listings.title,
      category: listings.category,
      model: listings.model,
      condition: listings.condition,
      price: listings.price,
      area: listings.area,
      status: listings.status,
      rejectionReason: listings.rejectionReason,
      createdAt: listings.createdAt,
      sellerName: users.name,
      sellerPhone: users.phone,
    })
    .from(listings)
    .leftJoin(users, eq(users.id, listings.sellerId))
    .where(where)
    .orderBy(desc(listings.createdAt))
    .limit(limit)
    .offset((page - 1) * limit);

  const images = await imagesByListing(
    c.env,
    db,
    rows.map((row) => row.id),
  );
  const total = Number(countRow?.count ?? 0);

  return c.json({
    items: rows.map((row) => ({
      ...row,
      createdAt: toIsoSeconds(row.createdAt),
      images: images.get(row.id) ?? [],
    })),
    total,
    page,
    limit,
    hasMore: page * limit < total,
  });
});

adminRoute.get("/listings/:id", async (c) => {
  const db = getDb(c.env);
  const [row] = await db
    .select()
    .from(listings)
    .where(eq(listings.id, c.req.param("id")))
    .limit(1);

  if (!row) return c.json({ error: "not_found" }, 404);

  const images = await imagesByListing(c.env, db, [row.id]);

  const [seller] = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      phone: users.phone,
      role: users.role,
      verifiedAt: users.verifiedAt,
      bannedAt: users.bannedAt,
    })
    .from(users)
    .where(eq(users.id, row.sellerId))
    .limit(1);

  const [dealer] = await db
    .select({ slug: dealers.slug, shopName: dealers.shopName })
    .from(dealers)
    .where(eq(dealers.userId, row.sellerId))
    .limit(1);

  return c.json({
    ...withoutListingLocation(row),
    createdAt: toIsoSeconds(row.createdAt),
    updatedAt: toIsoSeconds(row.updatedAt),
    moderatedAt: toIsoSeconds(row.moderatedAt),
    images: images.get(row.id) ?? [],
    seller: seller
      ? {
          ...seller,
          verifiedAt: toIsoSeconds(seller.verifiedAt),
          bannedAt: toIsoSeconds(seller.bannedAt),
          dealer: dealer ?? null,
        }
      : null,
  });
});

adminRoute.patch("/listings/:id", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      { error: "invalid_body", issues: parsed.error.flatten() },
      400,
    );
  }

  const { action, reason } = parsed.data;
  if (action === "reject" && (!reason || reason.length < 3)) {
    return c.json({ error: "reason_required" }, 400);
  }

  const db = getDb(c.env);
  const id = c.req.param("id");
  const [existing] = await db
    .select({ id: listings.id, status: listings.status })
    .from(listings)
    .where(eq(listings.id, id))
    .limit(1);

  if (!existing) return c.json({ error: "not_found" }, 404);
  if (existing.status !== "pending_review") {
    return c.json({ error: "invalid_transition", status: existing.status }, 409);
  }

  const now = new Date();
  await db
    .update(listings)
    .set({
      status: action === "approve" ? "active" : "rejected",
      rejectionReason: action === "reject" ? (reason ?? null) : null,
      moderatedBy: c.get("userId"),
      moderatedAt: now,
      updatedAt: now,
    })
    .where(and(eq(listings.id, id), eq(listings.status, "pending_review")));

  if (action === "reject") {
    const images = await db
      .select({ r2Key: listingImages.r2Key })
      .from(listingImages)
      .where(eq(listingImages.listingId, id));

    await deleteMediaKeys(
      c.env,
      images.map((image) => image.r2Key),
    );
    await db.delete(listingImages).where(eq(listingImages.listingId, id));
  }

  return c.json({
    ok: true,
    id,
    status: action === "approve" ? "active" : "rejected",
  });
});

adminRoute.patch("/listings/:id/remove", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = removeListingSchema.safeParse(body ?? {});
  if (!parsed.success) {
    return c.json(
      { error: "invalid_body", issues: parsed.error.flatten() },
      400,
    );
  }

  const db = getDb(c.env);
  const id = c.req.param("id");
  const [existing] = await db
    .select({ id: listings.id, status: listings.status })
    .from(listings)
    .where(eq(listings.id, id))
    .limit(1);

  if (!existing) return c.json({ error: "not_found" }, 404);

  if (existing.status !== "removed") {
    const now = new Date();
    await db
      .update(listings)
      .set({
        status: "removed",
        rejectionReason: parsed.data.reason ?? null,
        moderatedBy: c.get("userId"),
        moderatedAt: now,
        updatedAt: now,
      })
      .where(eq(listings.id, id));

    await purgeListingMedia(c.env, db, [id]);

    await db
      .update(reports)
      .set({ status: "resolved" })
      .where(and(eq(reports.listingId, id), eq(reports.status, "open")));
  }

  return c.json({ ok: true, id, status: "removed" });
});

adminRoute.get("/users", async (c) => {
  const parsed = userQuerySchema.safeParse(c.req.query());
  if (!parsed.success) {
    return c.json(
      { error: "invalid_query", issues: parsed.error.flatten() },
      400,
    );
  }

  const { q, limit } = parsed.data;
  const db = getDb(c.env);
  const search = q
    ? or(like(users.email, `%${q}%`), like(users.name, `%${q}%`))
    : undefined;

  const rows = await db
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
      phone: users.phone,
      role: users.role,
      bannedAt: users.bannedAt,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(search)
    .orderBy(desc(users.createdAt))
    .limit(limit);

  return c.json({
    items: rows.map((row) => ({
      ...row,
      bannedAt: toIsoSeconds(row.bannedAt),
      createdAt: toIsoSeconds(row.createdAt),
    })),
  });
});

adminRoute.patch("/users/:id", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = userActionSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      { error: "invalid_body", issues: parsed.error.flatten() },
      400,
    );
  }

  const db = getDb(c.env);
  const id = c.req.param("id");
  const [target] = await db
    .select({ id: users.id, role: users.role, bannedAt: users.bannedAt })
    .from(users)
    .where(eq(users.id, id))
    .limit(1);

  if (!target) return c.json({ error: "not_found" }, 404);
  if (target.role === "admin") {
    return c.json({ error: "admin_protected" }, 403);
  }

  if (parsed.data.action === "unban") {
    await db.update(users).set({ bannedAt: null }).where(eq(users.id, id));
    return c.json({ ok: true, id, banned: false });
  }

  const now = new Date();
  await db.update(users).set({ bannedAt: now }).where(eq(users.id, id));

  const owned = await db
    .select({ id: listings.id })
    .from(listings)
    .where(and(eq(listings.sellerId, id), ne(listings.status, "removed")));
  const ownedIds = owned.map((row) => row.id);

  if (ownedIds.length > 0) {
    await db
      .update(listings)
      .set({
        status: "removed",
        moderatedBy: c.get("userId"),
        moderatedAt: now,
        updatedAt: now,
      })
      .where(inArray(listings.id, ownedIds));

    await purgeListingMedia(c.env, db, ownedIds);

    await db
      .update(reports)
      .set({ status: "resolved" })
      .where(
        and(
          inArray(reports.listingId, ownedIds),
          eq(reports.status, "open"),
        ),
      );
  }

  return c.json({ ok: true, id, banned: true, removedListings: ownedIds.length });
});

adminRoute.get("/conversation-reports", async (c) => {
  const status = c.req.query("status") ?? "open";
  if (!["open", "resolved", "dismissed"].includes(status)) {
    return c.json({ error: "invalid_query" }, 400);
  }

  const db = getDb(c.env);
  const rows = await db
    .select({
      id: conversationReports.id,
      conversationId: conversationReports.conversationId,
      messageId: conversationReports.messageId,
      reporterId: conversationReports.reporterId,
      reporterName: users.name,
      reason: conversationReports.reason,
      notes: conversationReports.notes,
      status: conversationReports.status,
      createdAt: conversationReports.createdAt,
      listingId: listings.id,
      listingTitle: listings.title,
    })
    .from(conversationReports)
    .leftJoin(users, eq(users.id, conversationReports.reporterId))
    .leftJoin(
      conversations,
      eq(conversations.id, conversationReports.conversationId),
    )
    .leftJoin(listings, eq(listings.id, conversations.listingId))
    .where(eq(conversationReports.status, status as "open"))
    .orderBy(desc(conversationReports.createdAt))
    .limit(100);

  return c.json({
    items: rows.map((row) => ({
      ...row,
      createdAt: toIsoSeconds(row.createdAt),
    })),
  });
});

adminRoute.get("/conversations/:id", async (c) => {
  const db = getDb(c.env);
  const id = c.req.param("id");
  const [conversation] = await db
    .select()
    .from(conversations)
    .where(eq(conversations.id, id))
    .limit(1);

  if (!conversation) return c.json({ error: "not_found" }, 404);

  const [messagesRows, listingRows, buyerRows, sellerRows] =
    await Promise.all([
      db
        .select()
        .from(messages)
        .where(eq(messages.conversationId, id))
        .orderBy(asc(messages.createdAt), asc(messages.id))
        .limit(500),
      db
        .select({ id: listings.id, title: listings.title, status: listings.status })
        .from(listings)
        .where(eq(listings.id, conversation.listingId))
        .limit(1),
      db
        .select({ id: users.id, name: users.name })
        .from(users)
        .where(
          conversation.buyerId
            ? eq(users.id, conversation.buyerId)
            : isNull(users.id),
        )
        .limit(1),
      db
        .select({ id: users.id, name: users.name })
        .from(users)
        .where(eq(users.id, conversation.sellerId))
        .limit(1),
    ]);

  return c.json({
    id: conversation.id,
    listing: listingRows[0] ?? null,
    buyer: buyerRows[0] ?? null,
    seller: sellerRows[0] ?? null,
    messages: messagesRows.map((message) => ({
      id: message.id,
      body: message.body,
      senderId: message.senderId,
      createdAt: toIsoSeconds(message.createdAt),
    })),
  });
});

adminRoute.patch("/conversation-reports/:id", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = reportActionSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "invalid_body" }, 400);
  }

  const db = getDb(c.env);
  const id = c.req.param("id");
  const [existing] = await db
    .select({ id: conversationReports.id })
    .from(conversationReports)
    .where(eq(conversationReports.id, id))
    .limit(1);

  if (!existing) return c.json({ error: "not_found" }, 404);

  await db
    .update(conversationReports)
    .set({ status: parsed.data.action === "resolve" ? "resolved" : "dismissed" })
    .where(eq(conversationReports.id, id));

  return c.json({ ok: true });
});

adminRoute.get("/reports", async (c) => {
  const status = c.req.query("status") ?? "open";
  if (!["open", "resolved", "dismissed"].includes(status)) {
    return c.json({ error: "invalid_query" }, 400);
  }

  const db = getDb(c.env);
  const rows = await db
    .select({
      id: reports.id,
      listingId: reports.listingId,
      listingTitle: listings.title,
      reason: reports.reason,
      notes: reports.notes,
      status: reports.status,
      createdAt: reports.createdAt,
    })
    .from(reports)
    .leftJoin(listings, eq(listings.id, reports.listingId))
    .where(eq(reports.status, status as "open"))
    .orderBy(desc(reports.createdAt))
    .limit(100);

  return c.json({
    items: rows.map((row) => ({
      ...row,
      createdAt: toIsoSeconds(row.createdAt),
    })),
  });
});

adminRoute.patch("/reports/:id", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = reportActionSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      { error: "invalid_body", issues: parsed.error.flatten() },
      400,
    );
  }

  const db = getDb(c.env);
  const id = c.req.param("id");
  const [existing] = await db
    .select({ id: reports.id })
    .from(reports)
    .where(eq(reports.id, id))
    .limit(1);

  if (!existing) return c.json({ error: "not_found" }, 404);

  await db
    .update(reports)
    .set({ status: parsed.data.action === "resolve" ? "resolved" : "dismissed" })
    .where(eq(reports.id, id));

  return c.json({ ok: true });
});
