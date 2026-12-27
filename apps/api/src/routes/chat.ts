import { and, asc, desc, eq, gt, inArray, isNull, lt, or, sql } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";
import { reportReasonSchema } from "@iexchange/shared";
import { getDb } from "../db";
import {
  contactEvents,
  conversationReports,
  conversations,
  listings,
  messages,
  users,
} from "../db/schema";
import { requireUser } from "../middleware/auth";
import type { AppEnv } from "../types";

export const chatRoute = new Hono<AppEnv>();

chatRoute.use("*", requireUser);

const createConversationSchema = z.object({
  listingId: z.string().min(1),
});

const messageSchema = z.object({
  body: z.string().trim().min(1).max(2000),
  clientId: z.string().trim().min(1).max(64),
});

const reportSchema = z.object({
  messageId: z.string().min(1).optional(),
  reason: reportReasonSchema,
  notes: z.string().trim().max(1000).optional(),
});

const MESSAGE_PREVIEW_LENGTH = 160;
const PAGE_LIMIT = 50;

function toIsoSeconds(value: Date | null): number | null {
  return value ? Math.floor(value.getTime() / 1000) : null;
}

function encodeCursor(createdAt: Date, id: string): string {
  const raw = `${Math.floor(createdAt.getTime() / 1000)}:${id}`;
  return btoa(raw).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodeCursor(value: string): { date: Date; id: string } | null {
  try {
    const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
    const raw = atob(normalized + "=".repeat((4 - (normalized.length % 4)) % 4));
    const [seconds, id] = raw.split(":");
    const parsed = Number(seconds);
    if (!id || !Number.isFinite(parsed)) return null;
    return { date: new Date(parsed * 1000), id };
  } catch {
    return null;
  }
}

type Db = ReturnType<typeof getDb>;

async function unreadCounts(
  db: Db,
  userId: string,
): Promise<Map<string, number>> {
  const rows = await db
    .select({
      id: conversations.id,
      unread: sql<number>`count(case when (${messages.senderId} <> ${userId} or (${messages.senderId} is null and ${conversations.buyerId} is null)) and (${messages.createdAt} > case when ${conversations.buyerId} = ${userId} then coalesce(${conversations.buyerLastReadAt}, 0) else coalesce(${conversations.sellerLastReadAt}, 0) end) then 1 end)`,
    })
    .from(conversations)
    .leftJoin(
      messages,
      eq(messages.conversationId, conversations.id),
    )
    .where(
      or(
        eq(conversations.buyerId, userId),
        eq(conversations.sellerId, userId),
      ),
    )
    .groupBy(conversations.id);

  return new Map(rows.map((row) => [row.id, Number(row.unread ?? 0)]));
}

async function conversationForUser(
  db: Db,
  conversationId: string,
  userId: string,
) {
  const [row] = await db
    .select()
    .from(conversations)
    .where(eq(conversations.id, conversationId))
    .limit(1);

  if (!row) return null;
  if (row.buyerId !== userId && row.sellerId !== userId) return null;
  return row;
}

async function summaryFor(
  db: Db,
  conversation: typeof conversations.$inferSelect,
  userId: string,
  unread: number,
) {
  const [listing] = await db
    .select({
      id: listings.id,
      title: listings.title,
      price: listings.price,
      status: listings.status,
    })
    .from(listings)
    .where(eq(listings.id, conversation.listingId))
    .limit(1);

  const otherId =
    conversation.buyerId === userId
      ? conversation.sellerId
      : conversation.buyerId;
  const [other] = otherId
    ? await db
        .select({ id: users.id, name: users.name })
        .from(users)
        .where(eq(users.id, otherId))
        .limit(1)
    : [null];

  return {
    id: conversation.id,
    listing: listing ?? null,
    other: other ?? null,
    lastMessageAt: toIsoSeconds(conversation.lastMessageAt),
    lastMessagePreview: conversation.lastMessagePreview,
    unread,
  };
}

chatRoute.post("/", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = createConversationSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "invalid_body" }, 400);
  }

  const userId = c.get("userId");
  const db = getDb(c.env);
  const [listing] = await db
    .select({
      id: listings.id,
      sellerId: listings.sellerId,
      status: listings.status,
    })
    .from(listings)
    .where(eq(listings.id, parsed.data.listingId))
    .limit(1);

  if (!listing) return c.json({ error: "not_found" }, 404);
  if (listing.sellerId === userId) {
    return c.json({ error: "cannot_message_self" }, 400);
  }
  if (listing.status !== "active" && listing.status !== "sold") {
    return c.json({ error: "listing_unavailable" }, 409);
  }

  const [existing] = await db
    .select()
    .from(conversations)
    .where(
      and(
        eq(conversations.listingId, listing.id),
        eq(conversations.buyerId, userId),
      ),
    )
    .limit(1);

  let conversation = existing;

  if (!conversation) {
    const id = crypto.randomUUID();
    try {
      await db.insert(conversations).values({
        id,
        listingId: listing.id,
        buyerId: userId,
        sellerId: listing.sellerId,
      });
      await db.insert(contactEvents).values({
        id: crypto.randomUUID(),
        listingId: listing.id,
        userId,
        channel: "chat",
      });
    } catch {
      const [raced] = await db
        .select()
        .from(conversations)
        .where(
          and(
            eq(conversations.listingId, listing.id),
            eq(conversations.buyerId, userId),
          ),
        )
        .limit(1);
      conversation = raced;
    }

    if (!conversation) {
      const [created] = await db
        .select()
        .from(conversations)
        .where(eq(conversations.id, id))
        .limit(1);
      conversation = created;
    }
  }

  if (!conversation) {
    return c.json({ error: "internal_error" }, 500);
  }

  const unread = (await unreadCounts(db, userId)).get(conversation.id) ?? 0;
  return c.json(await summaryFor(db, conversation, userId, unread));
});

chatRoute.get("/", async (c) => {
  const userId = c.get("userId");
  const db = getDb(c.env);
  const rows = await db
    .select()
    .from(conversations)
    .where(
      or(
        eq(conversations.buyerId, userId),
        eq(conversations.sellerId, userId),
      ),
    )
    .orderBy(desc(conversations.lastMessageAt))
    .limit(100);

  if (rows.length === 0) return c.json({ items: [] });

  const unread = await unreadCounts(db, userId);
  const listingIds = [...new Set(rows.map((row) => row.listingId))];
  const otherIds = [
    ...new Set(
      rows
        .map((row) =>
          row.buyerId === userId ? row.sellerId : row.buyerId,
        )
        .filter((value): value is string => Boolean(value)),
    ),
  ];

  const [listingRows, userRows] = await Promise.all([
    db
      .select({
        id: listings.id,
        title: listings.title,
        price: listings.price,
        status: listings.status,
      })
      .from(listings)
      .where(inArray(listings.id, listingIds)),
    db
      .select({ id: users.id, name: users.name })
      .from(users)
      .where(inArray(users.id, otherIds)),
  ]);

  const listingMap = new Map(listingRows.map((row) => [row.id, row]));
  const userMap = new Map(userRows.map((row) => [row.id, row]));

  return c.json({
    items: rows.map((row) => {
      const otherId =
        row.buyerId === userId ? row.sellerId : row.buyerId;
      return {
        id: row.id,
        listing: listingMap.get(row.listingId) ?? null,
        other: otherId ? (userMap.get(otherId) ?? null) : null,
        lastMessageAt: toIsoSeconds(row.lastMessageAt),
        lastMessagePreview: row.lastMessagePreview,
        unread: unread.get(row.id) ?? 0,
      };
    }),
  });
});

chatRoute.get("/unread-count", async (c) => {
  const userId = c.get("userId");
  const db = getDb(c.env);
  const counts = await unreadCounts(db, userId);
  const unread = [...counts.values()].reduce((sum, value) => sum + value, 0);
  return c.json({ unread });
});

chatRoute.get("/:id", async (c) => {
  const userId = c.get("userId");
  const db = getDb(c.env);
  const conversation = await conversationForUser(
    db,
    c.req.param("id"),
    userId,
  );
  if (!conversation) return c.json({ error: "not_found" }, 404);

  const unread = (await unreadCounts(db, userId)).get(conversation.id) ?? 0;
  return c.json(await summaryFor(db, conversation, userId, unread));
});

chatRoute.get("/:id/messages", async (c) => {
  const userId = c.get("userId");
  const db = getDb(c.env);
  const conversation = await conversationForUser(
    db,
    c.req.param("id"),
    userId,
  );
  if (!conversation) return c.json({ error: "not_found" }, 404);

  const limitRaw = Number(c.req.query("limit") ?? PAGE_LIMIT);
  const limit = Math.min(
    100,
    Math.max(1, Number.isFinite(limitRaw) ? Math.floor(limitRaw) : PAGE_LIMIT),
  );
  const afterRaw = c.req.query("after");
  const beforeRaw = c.req.query("before");
  const after = afterRaw ? decodeCursor(afterRaw) : null;
  const before = beforeRaw ? decodeCursor(beforeRaw) : null;

  if ((afterRaw && !after) || (beforeRaw && !before)) {
    return c.json({ error: "invalid_cursor" }, 400);
  }

  const conditions = [eq(messages.conversationId, conversation.id)];

  if (after) {
    conditions.push(
      or(
        gt(messages.createdAt, after.date),
        and(eq(messages.createdAt, after.date), gt(messages.id, after.id)),
      )!,
    );
  }

  if (before) {
    conditions.push(
      or(
        lt(messages.createdAt, before.date),
        and(eq(messages.createdAt, before.date), lt(messages.id, before.id)),
      )!,
    );
  }

  const rows = await db
    .select()
    .from(messages)
    .where(and(...conditions))
    .orderBy(
      after ? asc(messages.createdAt) : desc(messages.createdAt),
      after ? asc(messages.id) : desc(messages.id),
    )
    .limit(limit + 1);

  const hasMore = rows.length > limit;
  const page = hasMore ? rows.slice(0, limit) : rows;
  const items = after ? page : [...page].reverse();

  return c.json({
    items: items.map((message) => ({
      id: message.id,
      body: message.body,
      senderId: message.senderId,
      senderRole: message.senderRole,
      clientId: message.clientId,
      createdAt: toIsoSeconds(message.createdAt),
    })),
    hasMore,
    nextCursor:
      items.length > 0
        ? encodeCursor(
            items[items.length - 1].createdAt,
            items[items.length - 1].id,
          )
        : null,
    previousCursor:
      items.length > 0
        ? encodeCursor(items[0].createdAt, items[0].id)
        : null,
  });
});

chatRoute.post("/:id/messages", async (c) => {
  const userId = c.get("userId");
  const db = getDb(c.env);
  const conversation = await conversationForUser(
    db,
    c.req.param("id"),
    userId,
  );
  if (!conversation) return c.json({ error: "not_found" }, 404);

  const body = await c.req.json().catch(() => null);
  const parsed = messageSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "invalid_body" }, 400);
  }

  const [duplicate] = await db
    .select()
    .from(messages)
    .where(
      and(
        eq(messages.conversationId, conversation.id),
        eq(messages.clientId, parsed.data.clientId),
      ),
    )
    .limit(1);

  if (duplicate) {
    return c.json({
      id: duplicate.id,
      body: duplicate.body,
      senderId: duplicate.senderId,
      senderRole: duplicate.senderRole,
      clientId: duplicate.clientId,
      createdAt: toIsoSeconds(duplicate.createdAt),
      cursor: encodeCursor(duplicate.createdAt, duplicate.id),
    });
  }

  const now = new Date();
  const minuteAgo = new Date(now.getTime() - 60 * 1000);
  const dayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

  const [{ minuteCount }] = await db
    .select({ minuteCount: sql<number>`count(*)` })
    .from(messages)
    .where(
      and(
        eq(messages.senderId, userId),
        gt(messages.createdAt, minuteAgo),
      ),
    );

  if (Number(minuteCount) >= 30) {
    return c.json({ error: "rate_limited" }, 429);
  }

  const [{ dayCount }] = await db
    .select({ dayCount: sql<number>`count(*)` })
    .from(messages)
    .where(
      and(eq(messages.senderId, userId), gt(messages.createdAt, dayAgo)),
    );

  if (Number(dayCount) >= 500) {
    return c.json({ error: "rate_limited" }, 429);
  }

  const [user] = await db
    .select({ createdAt: users.createdAt })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (user && now.getTime() - user.createdAt.getTime() < 24 * 60 * 60 * 1000) {
    const [{ newConversations }] = await db
      .select({ newConversations: sql<number>`count(*)` })
      .from(conversations)
      .where(
        and(
          eq(conversations.buyerId, userId),
          gt(conversations.createdAt, dayAgo),
        ),
      );

    if (Number(newConversations) >= 10) {
      return c.json({ error: "rate_limited" }, 429);
    }

    const [{ conversationMinute }] = await db
      .select({ conversationMinute: sql<number>`count(*)` })
      .from(messages)
      .where(
        and(
          eq(messages.senderId, userId),
          eq(messages.conversationId, conversation.id),
          gt(messages.createdAt, minuteAgo),
        ),
      );

    if (Number(conversationMinute) >= 5) {
      return c.json({ error: "rate_limited" }, 429);
    }
  }

  const message = {
    id: crypto.randomUUID(),
    conversationId: conversation.id,
    senderId: userId,
    senderRole: conversation.buyerId === userId ? ("buyer" as const) : ("seller" as const),
    body: parsed.data.body,
    clientId: parsed.data.clientId,
    createdAt: now,
  };
  const preview = parsed.data.body
    .replace(/\s+/g, " ")
    .slice(0, MESSAGE_PREVIEW_LENGTH);

  await db.batch([
    db.insert(messages).values(message),
    db
      .update(conversations)
      .set({ lastMessageAt: now, lastMessagePreview: preview })
      .where(eq(conversations.id, conversation.id)),
  ]);

  return c.json({
    id: message.id,
    body: message.body,
    senderId: message.senderId,
    senderRole: message.senderRole,
    clientId: message.clientId,
    createdAt: toIsoSeconds(message.createdAt),
    cursor: encodeCursor(message.createdAt, message.id),
  }, 201);
});

chatRoute.post("/:id/read", async (c) => {
  const userId = c.get("userId");
  const db = getDb(c.env);
  const conversation = await conversationForUser(
    db,
    c.req.param("id"),
    userId,
  );
  if (!conversation) return c.json({ error: "not_found" }, 404);

  const now = new Date();
  await db
    .update(conversations)
    .set(
      conversation.buyerId === userId
        ? { buyerLastReadAt: now }
        : { sellerLastReadAt: now },
    )
    .where(eq(conversations.id, conversation.id));

  return c.json({ ok: true });
});

chatRoute.post("/:id/report", async (c) => {
  const userId = c.get("userId");
  const db = getDb(c.env);
  const conversation = await conversationForUser(
    db,
    c.req.param("id"),
    userId,
  );
  if (!conversation) return c.json({ error: "not_found" }, 404);

  const body = await c.req.json().catch(() => null);
  const parsed = reportSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "invalid_body" }, 400);
  }

  if (parsed.data.messageId) {
    const [message] = await db
      .select({ id: messages.id })
      .from(messages)
      .where(
        and(
          eq(messages.id, parsed.data.messageId),
          eq(messages.conversationId, conversation.id),
        ),
      )
      .limit(1);
    if (!message) return c.json({ error: "not_found" }, 404);
  }

  const id = crypto.randomUUID();
  await db.insert(conversationReports).values({
    id,
    conversationId: conversation.id,
    messageId: parsed.data.messageId,
    reporterId: userId,
    reason: parsed.data.reason,
    notes: parsed.data.notes,
  });

  return c.json({ id, status: "open" }, 201);
});

// ---------------------------------------------------------------------------
// Guest (no-signup) buyer chat + guest-claim
// ---------------------------------------------------------------------------

const GUEST_TOKEN_PATTERN = /^[A-Za-z0-9_-]{16,64}$/;

const guestConversationSchema = z.object({
  listingId: z.string().min(1),
  body: z.string().trim().min(1).max(2000).optional(),
  clientId: z.string().trim().min(1).max(64).optional(),
});

const GUEST_CONVERSATIONS_PER_DAY = 10;
const GUEST_MESSAGES_PER_MINUTE = 10;
const GUEST_MESSAGES_PER_HOUR = 40;

export const guestChatRoute = new Hono<AppEnv>();

guestChatRoute.use("*", async (c, next) => {
  const header = c.req.header("x-guest-token");
  const token = header?.trim();
  if (!token || !GUEST_TOKEN_PATTERN.test(token)) {
    return c.json({ error: "guest_token_required" }, 401);
  }
  c.set("guestToken", token);
  await next();
});

guestChatRoute.post("/", async (c) => {
  const guestToken = c.get("guestToken");
  const db = getDb(c.env);

  const body = await c.req.json().catch(() => null);
  const parsed = guestConversationSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "invalid_body" }, 400);
  }
  if (Boolean(parsed.data.body) !== Boolean(parsed.data.clientId)) {
    return c.json({ error: "invalid_body" }, 400);
  }

  const [listing] = await db
    .select({ id: listings.id, sellerId: listings.sellerId, status: listings.status })
    .from(listings)
    .where(eq(listings.id, parsed.data.listingId))
    .limit(1);
  if (!listing) return c.json({ error: "not_found" }, 404);
  if (listing.status !== "active" && listing.status !== "sold") {
    return c.json({ error: "listing_unavailable" }, 409);
  }

  const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const [{ recent }] = await db
    .select({ recent: sql<number>`count(*)` })
    .from(conversations)
    .where(
      and(
        eq(conversations.guestToken, guestToken),
        gt(conversations.createdAt, dayAgo),
      ),
    );
  if (Number(recent) >= GUEST_CONVERSATIONS_PER_DAY) {
    return c.json({ error: "rate_limited" }, 429);
  }

  const [existing] = await db
    .select({ id: conversations.id })
    .from(conversations)
    .where(
      and(
        eq(conversations.listingId, listing.id),
        eq(conversations.guestToken, guestToken),
      ),
    )
    .limit(1);
  if (existing) {
    return c.json({ id: existing.id, existing: true }, 200);
  }

  const id = crypto.randomUUID();
  const now = new Date();
  const preview = parsed.data.body
    ? parsed.data.body.replace(/\s+/g, " ").slice(0, MESSAGE_PREVIEW_LENGTH)
    : null;

  await db.insert(conversations).values({
    id,
    listingId: listing.id,
    buyerId: null,
    guestToken,
    sellerId: listing.sellerId,
    lastMessageAt: now,
    lastMessagePreview: preview,
  });
  await db.insert(contactEvents).values({
    id: crypto.randomUUID(),
    listingId: listing.id,
    userId: null,
    guestToken,
    channel: "chat",
  });

  if (parsed.data.body && parsed.data.clientId) {
    await db.insert(messages).values({
      id: crypto.randomUUID(),
      conversationId: id,
      senderId: null,
      senderRole: "buyer",
      body: parsed.data.body,
      clientId: parsed.data.clientId,
      createdAt: now,
    });
  }
  return c.json({ id, existing: false }, 201);
});

async function guestConversationFor(
  db: Db,
  conversationId: string,
  guestToken: string,
) {
  const [row] = await db
    .select()
    .from(conversations)
    .where(
      and(
        eq(conversations.id, conversationId),
        eq(conversations.guestToken, guestToken),
      ),
    )
    .limit(1);
  return row ?? null;
}

guestChatRoute.get("/:id", async (c) => {
  const guestToken = c.get("guestToken");
  const db = getDb(c.env);
  const conversation = await guestConversationFor(
    db,
    c.req.param("id"),
    guestToken,
  );
  if (!conversation) return c.json({ error: "not_found" }, 404);

  const [listing] = await db
    .select({
      id: listings.id,
      title: listings.title,
      price: listings.price,
      status: listings.status,
    })
    .from(listings)
    .where(eq(listings.id, conversation.listingId))
    .limit(1);

  const rows = await db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, conversation.id))
    .orderBy(asc(messages.createdAt))
    .limit(100);

  return c.json({
    id: conversation.id,
    listing: listing ?? null,
    messages: rows.map((message) => ({
      id: message.id,
      body: message.body,
      senderId: message.senderId,
      senderRole: message.senderRole,
      clientId: message.clientId,
      createdAt: toIsoSeconds(message.createdAt),
    })),
  });
});

guestChatRoute.post("/:id/messages", async (c) => {
  const guestToken = c.get("guestToken");
  const db = getDb(c.env);
  const conversation = await guestConversationFor(
    db,
    c.req.param("id"),
    guestToken,
  );
  if (!conversation) return c.json({ error: "not_found" }, 404);

  const body = await c.req.json().catch(() => null);
  const parsed = messageSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "invalid_body" }, 400);
  }

  const [duplicate] = await db
    .select()
    .from(messages)
    .where(
      and(
        eq(messages.conversationId, conversation.id),
        eq(messages.clientId, parsed.data.clientId),
      ),
    )
    .limit(1);

  if (duplicate) {
    return c.json({
      id: duplicate.id,
      body: duplicate.body,
      senderId: duplicate.senderId,
      senderRole: duplicate.senderRole,
      clientId: duplicate.clientId,
      createdAt: toIsoSeconds(duplicate.createdAt),
    });
  }

  const minuteAgo = new Date(Date.now() - 60 * 1000);
  const hourAgo = new Date(Date.now() - 60 * 60 * 1000);

  const [{ minuteCount }] = await db
    .select({ minuteCount: sql<number>`count(*)` })
    .from(messages)
    .where(
      and(
        eq(messages.conversationId, conversation.id),
        eq(messages.senderRole, "buyer"),
        isNull(messages.senderId),
        gt(messages.createdAt, minuteAgo),
      ),
    );
  if (Number(minuteCount) >= GUEST_MESSAGES_PER_MINUTE) {
    return c.json({ error: "rate_limited" }, 429);
  }

  const [{ hourCount }] = await db
    .select({ hourCount: sql<number>`count(*)` })
    .from(messages)
    .where(
      and(
        eq(messages.conversationId, conversation.id),
        eq(messages.senderRole, "buyer"),
        isNull(messages.senderId),
        gt(messages.createdAt, hourAgo),
      ),
    );
  if (Number(hourCount) >= GUEST_MESSAGES_PER_HOUR) {
    return c.json({ error: "rate_limited" }, 429);
  }

  const now = new Date();
  const message = {
    id: crypto.randomUUID(),
    conversationId: conversation.id,
    senderId: null,
    senderRole: "buyer" as const,
    body: parsed.data.body,
    clientId: parsed.data.clientId,
    createdAt: now,
  };
  const preview = parsed.data.body
    .replace(/\s+/g, " ")
    .slice(0, MESSAGE_PREVIEW_LENGTH);

  await db.batch([
    db.insert(messages).values(message),
    db
      .update(conversations)
      .set({ lastMessageAt: now, lastMessagePreview: preview })
      .where(eq(conversations.id, conversation.id)),
  ]);

  return c.json(
    {
      id: message.id,
      body: message.body,
      senderId: null,
      senderRole: "buyer",
      clientId: message.clientId,
      createdAt: toIsoSeconds(message.createdAt),
    },
    201,
  );
});

// Signed-in users claim their anonymous threads on login.
chatRoute.post("/claim-guest", async (c) => {
  const userId = c.get("userId");
  const db = getDb(c.env);

  const body = await c.req.json().catch(() => null);
  const parsed = z
    .object({ token: z.string().trim().regex(GUEST_TOKEN_PATTERN) })
    .safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "invalid_body" }, 400);
  }

  const claimed = await db
    .update(conversations)
    .set({ buyerId: userId, guestToken: null })
    .where(
      and(
        eq(conversations.guestToken, parsed.data.token),
        isNull(conversations.buyerId),
      ),
    )
    .returning({ id: conversations.id });

  if (claimed.length > 0) {
    await db
      .update(messages)
      .set({ senderId: userId })
      .where(
        and(
          inArray(
            messages.conversationId,
            claimed.map((row) => row.id),
          ),
          eq(messages.senderRole, "buyer"),
          isNull(messages.senderId),
        ),
      );
  }

  return c.json({ claimed: claimed.length });
});
