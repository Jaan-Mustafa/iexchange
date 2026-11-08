import { and, eq, lt } from "drizzle-orm";
import { getDb } from "../db";
import { listingImages, listings, uploadEvents } from "../db/schema";
import { deleteMediaKeys, thumbKey } from "./media";
import type { Bindings } from "../types";

const DRAFT_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const ORPHAN_GRACE_MS = 60 * 60 * 1000;

export async function cleanupAbandonedDrafts(env: Bindings): Promise<number> {
  const db = getDb(env);
  const cutoff = new Date(Date.now() - DRAFT_TTL_MS);

  const drafts = await db
    .select({ id: listings.id })
    .from(listings)
    .where(and(eq(listings.status, "draft"), lt(listings.createdAt, cutoff)))
    .limit(50);

  await db
    .delete(uploadEvents)
    .where(lt(uploadEvents.createdAt, new Date(Date.now() - 24 * 60 * 60 * 1000)));

  let removed = 0;
  for (const draft of drafts) {
    const images = await db
      .select({ r2Key: listingImages.r2Key })
      .from(listingImages)
      .where(eq(listingImages.listingId, draft.id));

    await deleteMediaKeys(
      env,
      images.map((image) => image.r2Key),
    );
    await db.delete(listings).where(eq(listings.id, draft.id));
    removed += 1;
  }

  return removed;
}

export async function cleanupOrphanObjects(env: Bindings): Promise<number> {
  const db = getDb(env);
  const rows = await db
    .select({ r2Key: listingImages.r2Key })
    .from(listingImages);

  const known = new Set<string>();
  for (const row of rows) {
    known.add(row.r2Key);
    known.add(thumbKey(row.r2Key));
  }

  let cursor: string | undefined;
  let removed = 0;

  do {
    const page = await env.BUCKET.list({ prefix: "listings/", cursor });
    const orphans = page.objects
      .filter(
        (object) =>
          !known.has(object.key) &&
          Date.now() - object.uploaded.getTime() > ORPHAN_GRACE_MS,
      )
      .map((object) => object.key);

    if (orphans.length > 0) {
      await env.BUCKET.delete(orphans);
      removed += orphans.length;
    }

    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);

  return removed;
}
