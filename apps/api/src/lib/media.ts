import type { Bindings } from "../types";

export const DEFAULT_MEDIA_BASE = "https://media.iexchangehub.com";

export function mediaBase(env: Bindings): string {
  return (env.MEDIA_URL || DEFAULT_MEDIA_BASE).replace(/\/+$/, "");
}

export function thumbKey(r2Key: string): string {
  return r2Key.replace(/\.webp$/i, "-thumb.webp");
}

export function imageUrls(
  env: Bindings,
  r2Key: string,
): { url: string; thumbUrl: string } {
  const base = mediaBase(env);
  return {
    url: `${base}/${r2Key}`,
    thumbUrl: `${base}/${thumbKey(r2Key)}`,
  };
}

export async function deleteMediaKeys(
  env: Bindings,
  keys: string[],
): Promise<void> {
  const all = [...new Set(keys.flatMap((key) => [key, thumbKey(key)]))];
  for (let index = 0; index < all.length; index += 1000) {
    await env.BUCKET.delete(all.slice(index, index + 1000));
  }
}
