import { SAMPLE_LISTINGS } from "./sample";
import type {
  DealerResponse,
  ListingDetail,
  ListingsResponse,
} from "./types";

const API_URL = process.env.API_URL ?? "http://127.0.0.1:8787";

type QueryParams = Record<string, string | number | boolean | undefined>;

function buildUrl(path: string, params: QueryParams = {}) {
  const url = new URL(path, API_URL);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") {
      url.searchParams.set(key, String(value));
    }
  }
  return url;
}

export async function getListings(
  params: QueryParams = {},
): Promise<ListingsResponse> {
  try {
    const response = await fetch(buildUrl("/listings", params), {
      next: { revalidate: 30 },
    });
    if (!response.ok) throw new Error(`API ${response.status}`);
    return (await response.json()) as ListingsResponse;
  } catch {
    const filtered = SAMPLE_LISTINGS.filter((listing) => {
      if (params.category && listing.category !== params.category) return false;
      if (params.q) {
        const query = String(params.q).toLowerCase();
        return listing.title.toLowerCase().includes(query);
      }
      return true;
    });
    return {
      items: filtered,
      total: filtered.length,
      page: 1,
      limit: filtered.length,
      hasMore: false,
    };
  }
}

export async function getDealer(slug: string): Promise<DealerResponse | null> {
  try {
    const response = await fetch(buildUrl(`/dealers/${slug}`), {
      next: { revalidate: 60 },
    });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`API ${response.status}`);
    return (await response.json()) as DealerResponse;
  } catch {
    if (slug !== "sp-road-gadgets") return null;
    return {
      dealer: {
        id: "seed-dealer-profile-1",
        slug: "sp-road-gadgets",
        shopName: "SP Road Gadgets",
        address: "Shop 12, SP Road",
        city: "Bangalore",
        area: "SP Road",
        verifiedAt: 1761667200,
        userId: "seed-dealer-1",
        userName: "SP Road Gadgets",
      },
      items: SAMPLE_LISTINGS.filter(
        (listing) => listing.sellerId === "seed-dealer-1",
      ),
    };
  }
}

export async function getListing(id: string): Promise<ListingDetail | null> {
  try {
    const response = await fetch(buildUrl(`/listings/${id}`), {
      next: { revalidate: 30 },
    });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`API ${response.status}`);
    return (await response.json()) as ListingDetail;
  } catch {
    const fallback = SAMPLE_LISTINGS.find((listing) => listing.id === id);
    if (!fallback) return null;
    return {
      ...fallback,
      seller: {
        id: fallback.sellerId,
        name: "SP Road Gadgets",
        phone: null,
        phoneVisible: true,
        phoneMasked: "+91 98••••••••01",
        role: "dealer",
        sellerType: "dealer",
        verifiedAt: 1761667200,
        dealer: { slug: "sp-road-gadgets", shopName: "SP Road Gadgets" },
      },
    };
  }
}
