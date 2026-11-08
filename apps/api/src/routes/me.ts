import { desc, eq, inArray } from "drizzle-orm";
import { Hono } from "hono";
import { getDb } from "../db";
import { listingImages, listings } from "../db/schema";
import { imageUrls } from "../lib/media";
import { withoutListingLocation } from "../lib/privacy";
import { requireUser } from "../middleware/auth";
import type { AppEnv, ListingImageResponse } from "../types";

export const meRoute = new Hono<AppEnv>();

meRoute.get("/listings", requireUser, async (c) => {
  const db = getDb(c.env);
  const rows = await db
    .select()
    .from(listings)
    .where(eq(listings.sellerId, c.get("userId")))
    .orderBy(desc(listings.updatedAt));

  const images = rows.length
    ? await db
        .select()
        .from(listingImages)
        .where(
          inArray(
            listingImages.listingId,
            rows.map((row) => row.id),
          ),
        )
        .orderBy(listingImages.sortOrder)
    : [];

  const imagesByListing = new Map<string, ListingImageResponse[]>();
  for (const image of images) {
    const list = imagesByListing.get(image.listingId) ?? [];
    list.push({
      id: image.id,
      sortOrder: image.sortOrder,
      ...imageUrls(c.env, image.r2Key),
    });
    imagesByListing.set(image.listingId, list);
  }

  return c.json({
    items: rows.map((row) => ({
      ...withoutListingLocation(row),
      createdAt: row.createdAt
        ? Math.floor(row.createdAt.getTime() / 1000)
        : null,
      updatedAt: row.updatedAt
        ? Math.floor(row.updatedAt.getTime() / 1000)
        : null,
      moderatedAt: row.moderatedAt
        ? Math.floor(row.moderatedAt.getTime() / 1000)
        : null,
      images: imagesByListing.get(row.id) ?? [],
    })),
  });
});
