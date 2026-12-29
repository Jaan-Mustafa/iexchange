import type { MetadataRoute } from "next";
import { CATEGORIES } from "@iexchange/shared";
import { GUIDES } from "@/lib/guides";

export const dynamic = "force-dynamic";

const BASE_URL = "https://iexchangehub.com";
const API_URL = process.env.API_URL ?? "http://127.0.0.1:8787";

type ApiListing = {
  id: string;
  updatedAt: number | null;
};

type ApiDealer = {
  slug: string;
  createdAt: number | null;
};

function lastModified(seconds: number | null | undefined): Date | undefined {
  return seconds ? new Date(seconds * 1000) : undefined;
}

async function fetchJson<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch(`${API_URL}${path}`, { cache: "no-store" });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

async function activeListings(): Promise<ApiListing[]> {
  const items: ApiListing[] = [];

  for (let page = 1; page <= 100; page += 1) {
    const data = await fetchJson<{
      items: ApiListing[];
      hasMore: boolean;
    }>(`/listings?limit=50&page=${page}`);

    if (!data) break;
    items.push(...data.items);
    if (!data.hasMore) break;
  }

  return items;
}

async function dealers(): Promise<ApiDealer[]> {
  const data = await fetchJson<{ items: ApiDealer[] }>("/dealers");
  return data?.items ?? [];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [listings, dealerList] = await Promise.all([
    activeListings(),
    dealers(),
  ]);

  const staticPages: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/`, priority: 1, changeFrequency: "daily" },
    { url: `${BASE_URL}/listings`, priority: 0.9, changeFrequency: "hourly" },
    { url: `${BASE_URL}/post`, priority: 0.7, changeFrequency: "monthly" },
    { url: `${BASE_URL}/about`, priority: 0.3, changeFrequency: "yearly" },
    { url: `${BASE_URL}/safety`, priority: 0.4, changeFrequency: "monthly" },
    { url: `${BASE_URL}/privacy`, priority: 0.2, changeFrequency: "yearly" },
    { url: `${BASE_URL}/terms`, priority: 0.2, changeFrequency: "yearly" },
  ];

  const categoryPages: MetadataRoute.Sitemap = CATEGORIES.map((category) => ({
    url: `${BASE_URL}/listings?category=${category.slug}`,
    priority: 0.8,
    changeFrequency: "daily" as const,
  }));

  const listingPages: MetadataRoute.Sitemap = listings.map((listing) => ({
    url: `${BASE_URL}/listings/${listing.id}`,
    lastModified: lastModified(listing.updatedAt),
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  const dealerPages: MetadataRoute.Sitemap = dealerList.map((dealer) => ({
    url: `${BASE_URL}/dealers/${dealer.slug}`,
    lastModified: lastModified(dealer.createdAt),
    changeFrequency: "weekly" as const,
    priority: 0.5,
  }));

  const guidePages: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/blog`,
      priority: 0.7,
      changeFrequency: "weekly" as const,
    },
    {
      url: `${BASE_URL}/blog/best-second-hand-macbook-dealers-bangalore`,
      priority: 0.7,
      changeFrequency: "monthly" as const,
    },
    ...GUIDES.map((guide) => ({
      url: `${BASE_URL}/blog/${guide.slug}`,
      lastModified: lastModified(
        Math.floor(new Date(`${guide.updatedAt}T00:00:00Z`).getTime() / 1000) ||
          null,
      ),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];

  return [
    ...staticPages,
    ...categoryPages,
    ...guidePages,
    ...dealerPages,
    ...listingPages,
  ];
}
