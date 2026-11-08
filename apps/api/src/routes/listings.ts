import { and, asc, desc, eq, gte, inArray, like, lte, sql } from "drizzle-orm";
import type { SQL } from "drizzle-orm";
import { Hono, type Context } from "hono";
import {
  contactSchema,
  createListingSchema,
  listingQuerySchema,
  reportSchema,
  updateListingSchema,
} from "@iexchange/shared";
import { getDb } from "../db";
import {
  contactEvents,
  dealers,
  listingImages,
  listings,
  reports,
  users,
} from "../db/schema";
import { getCookie } from "hono/cookie";
import { readToken, SESSION_COOKIE } from "../lib/session";
import { requireUser } from "../middleware/auth";
import type { AppEnv, ListingResponse } from "../types";

export const listingsRoute = new Hono<AppEnv>();

async function optionalUserId(c: Context<AppEnv>): Promise<string | null> {
  if (!c.env.JWT_SECRET) return null;

  const header = c.req.header("authorization");
  const bearer =
    header && header.toLowerCase().startsWith("bearer ")
      ? header.slice(7).trim()
      : null;
  const token = bearer ?? getCookie(c, SESSION_COOKIE);
  if (!token) return null;

  const session = await readToken(token, c.env.JWT_SECRET);
  return session?.sub ?? null;
}

function toIsoSeconds(value: Date | null): number | null {
  return value ? Math.floor(value.getTime() / 1000) : null;
}

function serialize(
  row: typeof listings.$inferSelect,
  images: string[],
): ListingResponse {
  return {
    ...row,
    createdAt: toIsoSeconds(row.createdAt),
    updatedAt: toIsoSeconds(row.updatedAt),
    images,
  };
}

listingsRoute.get("/", async (c) => {
  const raw = Object.fromEntries(
    Object.entries(c.req.query()).filter(([, value]) => value !== ""),
  );
  const parsed = listingQuerySchema.safeParse(raw);
  if (!parsed.success) {
    return c.json(
      { error: "invalid_query", issues: parsed.error.flatten() },
      400,
    );
  }

  const query = parsed.data;
  const db = getDb(c.env);
  const conditions: SQL[] = [eq(listings.status, "active")];

  if (query.q) conditions.push(like(listings.title, `%${query.q}%`));
  if (query.category) conditions.push(eq(listings.category, query.category));
  if (query.model) conditions.push(like(listings.model, `%${query.model}%`));
  if (query.city) conditions.push(eq(listings.city, query.city));
  if (query.condition) conditions.push(eq(listings.condition, query.condition));
  if (query.minPrice !== undefined) {
    conditions.push(gte(listings.price, query.minPrice));
  }
  if (query.maxPrice !== undefined) {
    conditions.push(lte(listings.price, query.maxPrice));
  }
  if (query.minBattery !== undefined) {
    conditions.push(gte(listings.batteryHealth, query.minBattery));
  }
  if (query.hasBill !== undefined) {
    conditions.push(eq(listings.hasBill, query.hasBill));
  }
  if (query.hasWarranty !== undefined) {
    conditions.push(eq(listings.hasWarranty, query.hasWarranty));
  }

  const where = and(...conditions);
  const orderBy =
    query.sort === "price_asc"
      ? asc(listings.price)
      : query.sort === "price_desc"
        ? desc(listings.price)
        : desc(listings.createdAt);

  const [countRow] = await db
    .select({ count: sql<number>`count(*)` })
    .from(listings)
    .where(where);

  const rows = await db
    .select()
    .from(listings)
    .where(where)
    .orderBy(orderBy)
    .limit(query.limit)
    .offset((query.page - 1) * query.limit);

  const ids = rows.map((row) => row.id);
  const images = ids.length
    ? await db
        .select()
        .from(listingImages)
        .where(inArray(listingImages.listingId, ids))
    : [];

  const imagesByListing = new Map<string, string[]>();
  for (const image of images) {
    const list = imagesByListing.get(image.listingId) ?? [];
    list.push(image.r2Key);
    imagesByListing.set(image.listingId, list);
  }

  const total = Number(countRow?.count ?? 0);

  return c.json({
    items: rows.map((row) =>
      serialize(row, imagesByListing.get(row.id) ?? []),
    ),
    total,
    page: query.page,
    limit: query.limit,
    hasMore: query.page * query.limit < total,
  });
});

listingsRoute.get("/:id", async (c) => {
  const db = getDb(c.env);
  const [row] = await db
    .select()
    .from(listings)
    .where(eq(listings.id, c.req.param("id")))
    .limit(1);

  if (!row) {
    return c.json({ error: "not_found" }, 404);
  }

  const images = await db
    .select()
    .from(listingImages)
    .where(eq(listingImages.listingId, row.id));

  const [seller] = await db
    .select({
      id: users.id,
      name: users.name,
      phone: users.phone,
      role: users.role,
      verifiedAt: users.verifiedAt,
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
    ...serialize(row, images.map((image) => image.r2Key)),
    seller: seller
      ? {
          ...seller,
          verifiedAt: toIsoSeconds(seller.verifiedAt),
          dealer: dealer ?? null,
        }
      : null,
  });
});

listingsRoute.post("/", requireUser, async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = createListingSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      { error: "invalid_body", issues: parsed.error.flatten() },
      400,
    );
  }

  const input = parsed.data;
  const db = getDb(c.env);
  const id = crypto.randomUUID();
  const sellerId = c.get("userId");

  await db.insert(listings).values({
    id,
    sellerId,
    title: input.title,
    category: input.category,
    model: input.model,
    storage: input.storage,
    color: input.color,
    condition: input.condition,
    price: input.price,
    description: input.description,
    city: input.city,
    area: input.area,
    batteryHealth: input.batteryHealth,
    activationLockFree: input.activationLockFree,
    hasBill: input.hasBill,
    hasWarranty: input.hasWarranty,
    status: "pending_review",
  });

  if (input.imageKeys.length > 0) {
    await db.insert(listingImages).values(
      input.imageKeys.map((r2Key, index) => ({
        id: crypto.randomUUID(),
        listingId: id,
        r2Key,
        sortOrder: index,
      })),
    );
  }

  return c.json({ id, status: "pending_review" }, 201);
});

listingsRoute.patch("/:id", requireUser, async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = updateListingSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      { error: "invalid_body", issues: parsed.error.flatten() },
      400,
    );
  }

  const db = getDb(c.env);
  const id = c.req.param("id");
  const [existing] = await db
    .select()
    .from(listings)
    .where(eq(listings.id, id))
    .limit(1);

  if (!existing) return c.json({ error: "not_found" }, 404);
  if (existing.sellerId !== c.get("userId")) {
    return c.json({ error: "forbidden" }, 403);
  }

  const { imageKeys, ...fields } = parsed.data;
  await db
    .update(listings)
    .set({ ...fields, updatedAt: new Date() })
    .where(eq(listings.id, id));

  if (imageKeys) {
    await db.delete(listingImages).where(eq(listingImages.listingId, id));
    if (imageKeys.length > 0) {
      await db.insert(listingImages).values(
        imageKeys.map((r2Key, index) => ({
          id: crypto.randomUUID(),
          listingId: id,
          r2Key,
          sortOrder: index,
        })),
      );
    }
  }

  return c.json({ ok: true });
});

listingsRoute.post("/:id/contact", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "invalid_body" }, 400);
  }

  const db = getDb(c.env);
  const id = c.req.param("id");
  const [listing] = await db
    .select({ id: listings.id, status: listings.status })
    .from(listings)
    .where(eq(listings.id, id))
    .limit(1);

  if (!listing) return c.json({ error: "not_found" }, 404);
  if (listing.status !== "active") {
    return c.json({ error: "listing_unavailable" }, 409);
  }

  await db.insert(contactEvents).values({
    id: crypto.randomUUID(),
    listingId: id,
    userId: await optionalUserId(c),
    channel: parsed.data.channel,
  });

  return c.json({ ok: true });
});

listingsRoute.post("/:id/report", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = reportSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      { error: "invalid_body", issues: parsed.error.flatten() },
      400,
    );
  }

  const db = getDb(c.env);
  const id = c.req.param("id");
  const [listing] = await db
    .select({ id: listings.id })
    .from(listings)
    .where(eq(listings.id, id))
    .limit(1);

  if (!listing) return c.json({ error: "not_found" }, 404);

  const reportId = crypto.randomUUID();
  await db.insert(reports).values({
    id: reportId,
    listingId: id,
    reporterId: await optionalUserId(c),
    reason: parsed.data.reason,
    notes: parsed.data.notes,
  });

  return c.json({ id: reportId, status: "open" }, 201);
});
