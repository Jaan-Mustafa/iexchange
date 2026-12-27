import { and, desc, eq } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";
import { getDb } from "../db";
import { dealers, listings, users } from "../db/schema";
import { requireUser } from "../middleware/auth";
import type { AppEnv } from "../types";

export const dealersRoute = new Hono<AppEnv>();

dealersRoute.get("/", async (c) => {
  const db = getDb(c.env);
  const rows = await db
    .select({
      slug: dealers.slug,
      shopName: dealers.shopName,
      city: dealers.city,
      area: dealers.area,
      createdAt: dealers.createdAt,
    })
    .from(dealers)
    .orderBy(desc(dealers.createdAt))
    .limit(500);

  return c.json({
    items: rows.map((row) => ({
      ...row,
      createdAt: row.createdAt
        ? Math.floor(row.createdAt.getTime() / 1000)
        : null,
    })),
  });
});

const registerSchema = z.object({
  shopName: z.string().trim().min(2).max(80),
  area: z.string().trim().max(80).optional(),
  address: z.string().trim().max(200).optional(),
  phone: z.string().trim().max(20).optional(),
  gst: z.string().trim().max(20).optional(),
});

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

// Current user's dealer profile (or null)
dealersRoute.get("/me", requireUser, async (c) => {
  const db = getDb(c.env);
  const [row] = await db
    .select()
    .from(dealers)
    .where(eq(dealers.userId, c.get("userId")))
    .limit(1);

  if (!row) return c.json({ dealer: null });
  return c.json({
    dealer: {
      id: row.id,
      slug: row.slug,
      shopName: row.shopName,
      address: row.address,
      city: row.city,
      area: row.area,
      gst: row.gst,
      verifiedAt: row.verifiedAt
        ? Math.floor(row.verifiedAt.getTime() / 1000)
        : null,
    },
  });
});

// Register the signed-in account as a dealer / store
dealersRoute.post("/register", requireUser, async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "invalid_body" }, 400);
  }

  const db = getDb(c.env);
  const userId = c.get("userId");

  // Idempotent: if already registered, return the existing store
  const [existing] = await db
    .select()
    .from(dealers)
    .where(eq(dealers.userId, userId))
    .limit(1);
  if (existing) {
    return c.json({
      dealer: {
        id: existing.id,
        slug: existing.slug,
        shopName: existing.shopName,
        area: existing.area,
        address: existing.address,
        gst: existing.gst,
      },
      existing: true,
    });
  }

  const base = slugify(parsed.data.shopName) || "store";
  let slug = base;
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const [taken] = await db
      .select({ id: dealers.id })
      .from(dealers)
      .where(eq(dealers.slug, slug))
      .limit(1);
    if (!taken) break;
    slug = `${base}-${attempt + 2}`;
  }

  const id = crypto.randomUUID();
  await db.insert(dealers).values({
    id,
    userId,
    slug,
    shopName: parsed.data.shopName,
    address: parsed.data.address ?? null,
    city: "Bangalore",
    area: parsed.data.area ?? null,
    gst: parsed.data.gst ?? null,
  });

  // Promote the account to a dealer profile
  const phone = parsed.data.phone?.trim();
  await db
    .update(users)
    .set({
      role: "dealer",
      ...(phone ? { phone, showPhone: true } : {}),
    })
    .where(eq(users.id, userId));

  return c.json(
    {
      dealer: {
        id,
        slug,
        shopName: parsed.data.shopName,
        area: parsed.data.area ?? null,
        address: parsed.data.address ?? null,
        gst: parsed.data.gst ?? null,
      },
      existing: false,
    },
    201,
  );
});

dealersRoute.get("/:slug", async (c) => {
  const db = getDb(c.env);

  const [row] = await db
    .select({
      id: dealers.id,
      slug: dealers.slug,
      shopName: dealers.shopName,
      address: dealers.address,
      city: dealers.city,
      area: dealers.area,
      verifiedAt: dealers.verifiedAt,
      userId: dealers.userId,
      userName: users.name,
    })
    .from(dealers)
    .innerJoin(users, eq(dealers.userId, users.id))
    .where(eq(dealers.slug, c.req.param("slug")))
    .limit(1);

  if (!row) {
    return c.json({ error: "not_found" }, 404);
  }

  const items = await db
    .select()
    .from(listings)
    .where(
      and(eq(listings.sellerId, row.userId), eq(listings.status, "active")),
    )
    .orderBy(desc(listings.createdAt))
    .limit(48);

  return c.json({
    dealer: {
      ...row,
      verifiedAt: row.verifiedAt
        ? Math.floor(row.verifiedAt.getTime() / 1000)
        : null,
    },
    items: items.map((item) => ({
      ...item,
      createdAt: Math.floor(item.createdAt.getTime() / 1000),
      updatedAt: Math.floor(item.updatedAt.getTime() / 1000),
      images: [] as string[],
    })),
  });
});
