import { and, asc, desc, eq, inArray, sql, type SQL } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";
import { getDb } from "../db";
import { dealers, listingImages, listings, reports, users } from "../db/schema";
import { deleteMediaKeys, imageUrls } from "../lib/media";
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

function toIsoSeconds(value: Date | null): number | null {
  return value ? Math.floor(value.getTime() / 1000) : null;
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
    ...row,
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
