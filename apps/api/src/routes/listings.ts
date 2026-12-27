import { and, asc, desc, eq, gte, inArray, like, lte, sql } from "drizzle-orm";
import type { SQL } from "drizzle-orm";
import { Hono, type Context } from "hono";
import {
  CONTACT_REVEALS_PER_DAY,
  contactSchema,
  DISTANCE_RADII_KM,
  createListingSchema,
  imageOrderSchema,
  listingQuerySchema,
  MAX_IMAGE_BYTES,
  MAX_LISTING_IMAGES,
  reportSchema,
  sellerStatusSchema,
  updateListingSchema,
} from "@iexchange/shared";
import { getDb } from "../db";
import {
  contactEvents,
  dealers,
  listingImages,
  listings,
  reports,
  uploadEvents,
  users,
} from "../db/schema";
import { getCookie } from "hono/cookie";
import {
  detectImageType,
  pixelLimitIssues,
  processImage,
  readDimensions,
} from "../lib/image";
import { deleteMediaKeys, imageUrls, thumbKey } from "../lib/media";
import { geocodeArea } from "../lib/geocode";
import { maskPhone } from "../lib/phone";
import { readToken, SESSION_COOKIE } from "../lib/session";
import { requireUser } from "../middleware/auth";
import type { AppEnv, ListingImageResponse, ListingResponse } from "../types";

export const listingsRoute = new Hono<AppEnv>();

const UPLOAD_LIMIT_PER_HOUR = 60;
const EDITABLE_STATUSES = [
  "draft",
  "pending_review",
  "rejected",
  "active",
] as const;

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

// Guests self-identify with a random client-generated token kept in
// localStorage; it is only used for rate limiting, never linked to identity.
function guestTokenFrom(c: Context<AppEnv>): string | null {
  const header = c.req.header("x-guest-token");
  if (!header) return null;
  const token = header.trim();
  return /^[A-Za-z0-9_-]{16,64}$/.test(token) ? token : null;
}

function toIsoSeconds(value: Date | null): number | null {
  return value ? Math.floor(value.getTime() / 1000) : null;
}

function serializeImages(
  c: Context<AppEnv>,
  rows: (typeof listingImages.$inferSelect)[],
): ListingImageResponse[] {
  return [...rows]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((image) => ({
      id: image.id,
      sortOrder: image.sortOrder,
      ...imageUrls(c.env, image.r2Key),
    }));
}

type SellerTypeInfo = {
  sellerType: "dealer" | "individual";
  dealer: { slug: string; shopName: string } | null;
};

function serialize(
  c: Context<AppEnv>,
  row: typeof listings.$inferSelect,
  images: (typeof listingImages.$inferSelect)[],
  distanceKm?: number,
  sellerInfo?: SellerTypeInfo,
): ListingResponse {
  return {
    id: row.id,
    sellerId: row.sellerId,
    ...(sellerInfo
      ? { sellerType: sellerInfo.sellerType, dealer: sellerInfo.dealer }
      : {}),
    title: row.title,
    category: row.category,
    model: row.model,
    storage: row.storage,
    color: row.color,
    condition: row.condition,
    price: row.price,
    description: row.description,
    city: row.city,
    area: row.area,
    batteryHealth: row.batteryHealth,
    activationLockFree: row.activationLockFree,
    hasBill: row.hasBill,
    hasWarranty: row.hasWarranty,
    status: row.status,
    rejectionReason: row.rejectionReason,
    createdAt: toIsoSeconds(row.createdAt),
    updatedAt: toIsoSeconds(row.updatedAt),
    images: serializeImages(c, images),
    ...(distanceKm !== undefined ? { distanceKm } : {}),
  };
}

const EARTH_RADIUS_KM = 6371;

function distanceKmBetween(
  fromLat: number,
  fromLng: number,
  toLat: number,
  toLng: number,
): number {
  const toRadians = (value: number) => (value * Math.PI) / 180;
  const dLat = toRadians(toLat - fromLat);
  const dLng = toRadians(toLng - fromLng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(fromLat)) *
      Math.cos(toRadians(toLat)) *
      Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(a));
}

async function isAdmin(
  c: Context<AppEnv>,
  userId: string,
): Promise<boolean> {
  const db = getDb(c.env);
  const [user] = await db
    .select({ role: users.role })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  return user?.role === "admin";
}

async function canManageListing(
  c: Context<AppEnv>,
  userId: string,
  sellerId: string,
): Promise<boolean> {
  return userId === sellerId || (await isAdmin(c, userId));
}

async function sellerInfoFor(
  db: ReturnType<typeof getDb>,
  sellerIds: string[],
): Promise<Map<string, SellerTypeInfo>> {
  const map = new Map<string, SellerTypeInfo>();
  if (sellerIds.length === 0) return map;
  const rows = await db
    .select({
      userId: dealers.userId,
      slug: dealers.slug,
      shopName: dealers.shopName,
    })
    .from(dealers)
    .where(inArray(dealers.userId, sellerIds));
  for (const row of rows) {
    map.set(row.userId, {
      sellerType: "dealer",
      dealer: { slug: row.slug, shopName: row.shopName },
    });
  }
  for (const sellerId of sellerIds) {
    if (!map.has(sellerId)) {
      map.set(sellerId, { sellerType: "individual", dealer: null });
    }
  }
  return map;
}

async function loadImages(
  c: Context<AppEnv>,
  listingId: string,
): Promise<(typeof listingImages.$inferSelect)[]> {
  const db = getDb(c.env);
  return db
    .select()
    .from(listingImages)
    .where(eq(listingImages.listingId, listingId))
    .orderBy(asc(listingImages.sortOrder));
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
  const hasGeo =
    query.lat !== undefined ||
    query.lng !== undefined ||
    query.radiusKm !== undefined;

  if (
    hasGeo &&
    (query.lat === undefined ||
      query.lng === undefined ||
      query.radiusKm === undefined)
  ) {
    return c.json({ error: "invalid_query" }, 400);
  }

  if (query.sort === "distance" && !hasGeo) {
    return c.json({ error: "invalid_query" }, 400);
  }

  if (
    hasGeo &&
    !DISTANCE_RADII_KM.includes(
      query.radiusKm as (typeof DISTANCE_RADII_KM)[number],
    )
  ) {
    return c.json({ error: "invalid_query" }, 400);
  }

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

  if (
    hasGeo &&
    query.lat !== undefined &&
    query.lng !== undefined &&
    query.radiusKm !== undefined
  ) {
    const latDelta = query.radiusKm / 111.32;
    const lngDelta =
      query.radiusKm /
      (111.32 *
        Math.max(0.01, Math.cos((query.lat * Math.PI) / 180)));

    conditions.push(
      gte(listings.latitude, query.lat - latDelta),
      lte(listings.latitude, query.lat + latDelta),
      gte(listings.longitude, Math.max(-180, query.lng - lngDelta)),
      lte(listings.longitude, Math.min(180, query.lng + lngDelta)),
    );
  }

  const where = and(...conditions);
  const orderBy =
    query.sort === "price_asc"
      ? asc(listings.price)
      : query.sort === "price_desc"
        ? desc(listings.price)
        : desc(listings.createdAt);

  if (
    hasGeo &&
    query.lat !== undefined &&
    query.lng !== undefined &&
    query.radiusKm !== undefined
  ) {
    const candidates = await db
      .select()
      .from(listings)
      .where(where)
      .orderBy(orderBy)
      .limit(1000);

    const filtered = candidates
      .map((row) => {
        if (row.latitude === null || row.longitude === null) return null;
        const distance = distanceKmBetween(
          query.lat as number,
          query.lng as number,
          row.latitude,
          row.longitude,
        );
        return distance <= query.radiusKm! ? { row, distance } : null;
      })
      .filter(
        (
          value,
        ): value is {
          row: (typeof candidates)[number];
          distance: number;
        } => value !== null,
      );

    if (query.sort === "distance") {
      filtered.sort((a, b) => a.distance - b.distance);
    }

    const total = filtered.length;
    const start = (query.page - 1) * query.limit;
    const pageRows = filtered.slice(start, start + query.limit);
    const ids = pageRows.map(({ row }) => row.id);
    const images = ids.length
      ? await db
          .select()
          .from(listingImages)
          .where(inArray(listingImages.listingId, ids))
          .orderBy(asc(listingImages.sortOrder))
      : [];

    const imagesByListing = new Map<
      string,
      (typeof listingImages.$inferSelect)[]
    >();
    for (const image of images) {
      const list = imagesByListing.get(image.listingId) ?? [];
      list.push(image);
      imagesByListing.set(image.listingId, list);
    }

    const sellerInfo = await sellerInfoFor(
      db,
      [...new Set(pageRows.map(({ row }) => row.sellerId))],
    );

    return c.json({
      items: pageRows.map(({ row, distance }) =>
        serialize(
          c,
          row,
          imagesByListing.get(row.id) ?? [],
          Math.round(distance * 10) / 10,
          sellerInfo.get(row.sellerId),
        ),
      ),
      total,
      page: query.page,
      limit: query.limit,
      hasMore: query.page * query.limit < total,
    });
  }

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
        .orderBy(asc(listingImages.sortOrder))
    : [];

  const imagesByListing = new Map<string, (typeof listingImages.$inferSelect)[]>();
  for (const image of images) {
    const list = imagesByListing.get(image.listingId) ?? [];
    list.push(image);
    imagesByListing.set(image.listingId, list);
  }

  const total = Number(countRow?.count ?? 0);
  const sellerInfo = await sellerInfoFor(
    db,
    [...new Set(rows.map((row) => row.sellerId))],
  );

  return c.json({
    items: rows.map((row) =>
      serialize(
        c,
        row,
        imagesByListing.get(row.id) ?? [],
        undefined,
        sellerInfo.get(row.sellerId),
      ),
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

  if (row.status !== "active" && row.status !== "sold") {
    const viewerId = await optionalUserId(c);
    let allowed = viewerId === row.sellerId;

    if (!allowed && viewerId) {
      allowed = await isAdmin(c, viewerId);
    }

    if (!allowed) {
      return c.json({ error: "not_found" }, 404);
    }
  }

  const images = await loadImages(c, row.id);

  const [seller] = await db
    .select({
      id: users.id,
      name: users.name,
      phone: users.phone,
      showPhone: users.showPhone,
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

  // Individual sellers are chat-only; only dealers expose a (masked) phone.
  const sellerType: "dealer" | "individual" = dealer ? "dealer" : "individual";
  const phoneVisible = Boolean(
    dealer && seller?.showPhone && seller.phone,
  );

  return c.json({
    ...serialize(c, row, images, undefined, {
      sellerType,
      dealer: dealer ?? null,
    }),
    seller: seller
      ? {
          id: seller.id,
          name: seller.name,
          role: seller.role,
          sellerType,
          phone: null,
          phoneVisible,
          phoneMasked:
            phoneVisible && seller.phone ? maskPhone(seller.phone) : null,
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
  const geo = geocodeArea(input.area, input.city);

  await db.insert(listings).values({
    id,
    sellerId: c.get("userId"),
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
    latitude: geo.latitude,
    longitude: geo.longitude,
    geohash: geo.geohash,
    locationPrecision: geo.locationPrecision,
    locationUpdatedAt: new Date(),
    status: "draft",
  });

  return c.json({ id, status: "draft" }, 201);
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

  if (!EDITABLE_STATUSES.includes(existing.status as "draft")) {
    return c.json({ error: "invalid_state", status: existing.status }, 409);
  }

  await db
    .update(listings)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(listings.id, id));

  return c.json({ ok: true, status: existing.status });
});

listingsRoute.post("/:id/submit", requireUser, async (c) => {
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
  if (existing.status !== "draft" && existing.status !== "rejected") {
    return c.json({ error: "invalid_state", status: existing.status }, 409);
  }

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)` })
    .from(listingImages)
    .where(eq(listingImages.listingId, id));

  const incomplete =
    existing.title.trim().length < 5 ||
    !existing.model.trim() ||
    !existing.price ||
    !existing.category ||
    !existing.condition ||
    !existing.city;

  if (incomplete || Number(count) === 0) {
    return c.json(
      {
        error: "listing_incomplete",
        missingImages: Number(count) === 0,
        missingFields: incomplete,
      },
      400,
    );
  }

  const now = new Date();
  await db
    .update(listings)
    .set({
      status: "pending_review",
      rejectionReason: null,
      moderatedBy: null,
      moderatedAt: null,
      updatedAt: now,
    })
    .where(eq(listings.id, id));

  return c.json({ ok: true, status: "pending_review" });
});

listingsRoute.patch("/:id/status", requireUser, async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = sellerStatusSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      { error: "invalid_body", issues: parsed.error.flatten() },
      400,
    );
  }

  const db = getDb(c.env);
  const id = c.req.param("id");
  const [existing] = await db
    .select({
      id: listings.id,
      sellerId: listings.sellerId,
      status: listings.status,
    })
    .from(listings)
    .where(eq(listings.id, id))
    .limit(1);

  if (!existing) return c.json({ error: "not_found" }, 404);
  if (existing.sellerId !== c.get("userId")) {
    return c.json({ error: "forbidden" }, 403);
  }

  const target = parsed.data.status;
  const removable = ["draft", "pending_review", "active", "rejected"];

  if (target === "sold" && existing.status !== "active") {
    return c.json({ error: "invalid_state", status: existing.status }, 409);
  }
  if (target === "removed" && !removable.includes(existing.status)) {
    return c.json({ error: "invalid_state", status: existing.status }, 409);
  }

  if (existing.status !== target) {
    await db
      .update(listings)
      .set({ status: target, updatedAt: new Date() })
      .where(eq(listings.id, id));

    if (target === "removed") {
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
  }

  return c.json({ ok: true, status: target });
});

listingsRoute.post("/:id/images", requireUser, async (c) => {
  const db = getDb(c.env);
  const id = c.req.param("id");
  const userId = c.get("userId");

  const [listing] = await db
    .select({
      id: listings.id,
      sellerId: listings.sellerId,
      status: listings.status,
    })
    .from(listings)
    .where(eq(listings.id, id))
    .limit(1);

  if (!listing) return c.json({ error: "not_found" }, 404);
  if (!(await canManageListing(c, userId, listing.sellerId))) {
    return c.json({ error: "forbidden" }, 403);
  }
  if (!EDITABLE_STATUSES.includes(listing.status as "draft")) {
    return c.json({ error: "invalid_state", status: listing.status }, 409);
  }

  const [{ count, maxOrder }] = await db
    .select({
      count: sql<number>`count(*)`,
      maxOrder: sql<number | null>`max(${listingImages.sortOrder})`,
    })
    .from(listingImages)
    .where(eq(listingImages.listingId, id));

  if (Number(count) >= MAX_LISTING_IMAGES) {
    return c.json({ error: "too_many_images" }, 400);
  }

  const nextOrder = maxOrder === null ? 0 : Number(maxOrder) + 1;

  const [{ recent }] = await db
    .select({ recent: sql<number>`count(*)` })
    .from(uploadEvents)
    .where(
      and(
        eq(uploadEvents.userId, userId),
        gte(uploadEvents.createdAt, new Date(Date.now() - 60 * 60 * 1000)),
      ),
    );

  if (Number(recent) >= UPLOAD_LIMIT_PER_HOUR) {
    return c.json({ error: "rate_limited" }, 429);
  }

  const form = await c.req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) {
    return c.json({ error: "invalid_form" }, 400);
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return c.json({ error: "image_too_large" }, 413);
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = detectImageType(bytes);
  if (!type) {
    return c.json({ error: "invalid_image" }, 415);
  }

  if (pixelLimitIssues(readDimensions(bytes, type))) {
    return c.json({ error: "image_too_large" }, 413);
  }

  let processed;
  try {
    processed = processImage(bytes);
  } catch {
    return c.json({ error: "invalid_image" }, 415);
  }

  const imageId = crypto.randomUUID();
  const r2Key = `listings/${id}/${imageId}.webp`;
  const thumbR2Key = thumbKey(r2Key);
  const cacheControl = "public, max-age=3600";

  try {
    await Promise.all([
      c.env.BUCKET.put(r2Key, processed.full, {
        httpMetadata: {
          contentType: "image/webp",
          cacheControl,
        },
      }),
      c.env.BUCKET.put(thumbR2Key, processed.thumb, {
        httpMetadata: {
          contentType: "image/webp",
          cacheControl,
        },
      }),
    ]);

    await db.insert(listingImages).values({
      id: imageId,
      listingId: id,
      r2Key,
      sortOrder: nextOrder,
    });

    await db.insert(uploadEvents).values({
      id: crypto.randomUUID(),
      userId,
    });
  } catch (error) {
    await deleteMediaKeys(c.env, [r2Key]).catch(() => undefined);
    throw error;
  }

  return c.json(
    {
      image: {
        id: imageId,
        sortOrder: nextOrder,
        ...imageUrls(c.env, r2Key),
      },
    },
    201,
  );
});

listingsRoute.delete("/:id/images/:imageId", requireUser, async (c) => {
  const db = getDb(c.env);
  const id = c.req.param("id");
  const imageId = c.req.param("imageId");

  const [listing] = await db
    .select({ sellerId: listings.sellerId, status: listings.status })
    .from(listings)
    .where(eq(listings.id, id))
    .limit(1);

  if (!listing) return c.json({ error: "not_found" }, 404);
  if (!(await canManageListing(c, c.get("userId"), listing.sellerId))) {
    return c.json({ error: "forbidden" }, 403);
  }
  if (!EDITABLE_STATUSES.includes(listing.status as "draft")) {
    return c.json({ error: "invalid_state", status: listing.status }, 409);
  }

  const [image] = await db
    .select()
    .from(listingImages)
    .where(
      and(eq(listingImages.id, imageId), eq(listingImages.listingId, id)),
    )
    .limit(1);

  if (!image) return c.json({ error: "not_found" }, 404);

  await deleteMediaKeys(c.env, [image.r2Key]);
  await db.delete(listingImages).where(eq(listingImages.id, imageId));

  return c.json({ ok: true });
});

listingsRoute.patch("/:id/images/order", requireUser, async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = imageOrderSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      { error: "invalid_body", issues: parsed.error.flatten() },
      400,
    );
  }

  const db = getDb(c.env);
  const id = c.req.param("id");

  const [listing] = await db
    .select({ sellerId: listings.sellerId, status: listings.status })
    .from(listings)
    .where(eq(listings.id, id))
    .limit(1);

  if (!listing) return c.json({ error: "not_found" }, 404);
  if (!(await canManageListing(c, c.get("userId"), listing.sellerId))) {
    return c.json({ error: "forbidden" }, 403);
  }
  if (!EDITABLE_STATUSES.includes(listing.status as "draft")) {
    return c.json({ error: "invalid_state", status: listing.status }, 409);
  }

  const images = await loadImages(c, id);
  const current = new Set(images.map((image) => image.id));
  const requested = parsed.data.imageIds;

  const sameSet =
    requested.length === current.size &&
    new Set(requested).size === requested.length &&
    requested.every((imageId) => current.has(imageId));

  if (!sameSet) {
    return c.json({ error: "image_set_mismatch" }, 400);
  }

  for (const [index, imageId] of requested.entries()) {
    await db
      .update(listingImages)
      .set({ sortOrder: index })
      .where(eq(listingImages.id, imageId));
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
    .select({
      id: listings.id,
      sellerId: listings.sellerId,
      status: listings.status,
      phone: users.phone,
      showPhone: users.showPhone,
    })
    .from(listings)
    .innerJoin(users, eq(users.id, listings.sellerId))
    .where(eq(listings.id, id))
    .limit(1);

  if (!listing) return c.json({ error: "not_found" }, 404);
  if (listing.status !== "active") {
    return c.json({ error: "listing_unavailable" }, 409);
  }
  if (!listing.showPhone || !listing.phone) {
    return c.json({ error: "contact_unavailable" }, 409);
  }

  const [dealerRow] = await db
    .select({ id: dealers.id })
    .from(dealers)
    .where(eq(dealers.userId, listing.sellerId))
    .limit(1);
  if (!dealerRow) {
    // Individual sellers are chat-only (PRD decision #3).
    return c.json({ error: "chat_only" }, 409);
  }

  const userId = await optionalUserId(c);
  const guestToken = userId ? null : guestTokenFrom(c);
  if (!userId && !guestToken) {
    return c.json({ error: "sign_in_required" }, 401);
  }

  if (userId) {
    const [{ recent }] = await db
      .select({ recent: sql<number>`count(*)` })
      .from(contactEvents)
      .where(
        and(
          eq(contactEvents.userId, userId),
          gte(
            contactEvents.createdAt,
            new Date(Date.now() - 24 * 60 * 60 * 1000),
          ),
        ),
      );

    if (Number(recent) >= CONTACT_REVEALS_PER_DAY) {
      return c.json({ error: "contact_limit_reached" }, 429);
    }
  } else {
    if (!guestToken) {
      return c.json({ error: "sign_in_required" }, 401);
    }
    // Guests: 5 reveals per hour per token (PRD: buyer contact path)
    const [{ recent }] = await db
      .select({ recent: sql<number>`count(*)` })
      .from(contactEvents)
      .where(
        and(
          eq(contactEvents.guestToken, guestToken),
          gte(contactEvents.createdAt, new Date(Date.now() - 60 * 60 * 1000)),
        ),
      );

    if (Number(recent) >= 5) {
      return c.json({ error: "contact_limit_reached" }, 429);
    }
  }

  await db.insert(contactEvents).values({
    id: crypto.randomUUID(),
    listingId: id,
    userId,
    guestToken,
    channel: parsed.data.channel,
  });

  return c.json({ ok: true, phone: listing.phone });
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
    .select({ id: listings.id, sellerId: listings.sellerId })
    .from(listings)
    .where(eq(listings.id, id))
    .limit(1);

  if (!listing) return c.json({ error: "not_found" }, 404);

  const reporterId = await optionalUserId(c);
  if (reporterId === listing.sellerId) {
    return c.json({ error: "cannot_report_own" }, 400);
  }

  if (reporterId) {
    const [duplicate] = await db
      .select({ id: reports.id })
      .from(reports)
      .where(
        and(
          eq(reports.listingId, id),
          eq(reports.reporterId, reporterId),
          eq(reports.status, "open"),
        ),
      )
      .limit(1);

    if (duplicate) {
      return c.json({ error: "already_reported" }, 409);
    }
  }

  const reportId = crypto.randomUUID();
  await db.insert(reports).values({
    id: reportId,
    listingId: id,
    reporterId,
    reason: parsed.data.reason,
    notes: parsed.data.notes,
  });

  return c.json({ id: reportId, status: "open" }, 201);
});
