import { and, desc, eq } from "drizzle-orm";
import { Hono } from "hono";
import { getDb } from "../db";
import { dealers, listings, users } from "../db/schema";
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
