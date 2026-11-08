import type { Metadata } from "next";
import Link from "next/link";
import { SlidersHorizontal } from "lucide-react";
import { CATEGORIES, CATEGORY_LABELS } from "@iexchange/shared";
import { ListingGrid } from "@/components/listing-card";
import { PageShell } from "@/components/page-shell";
import { Badge } from "@/components/ui/badge";
import { getListings } from "@/lib/api";
import { cn } from "@/lib/utils";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: SearchParams;
}): Promise<Metadata> {
  const sp = await searchParams;
  const q = first(sp.q);
  const category = first(sp.category);
  const label =
    q ?? (category ? CATEGORY_LABELS[category as keyof typeof CATEGORY_LABELS] : undefined);
  return {
    title: label ? `${label} in Bangalore` : "All Apple products in Bangalore",
  };
}

export default async function ListingsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const q = first(sp.q);
  const category = first(sp.category);
  const condition = first(sp.condition);
  const sort = first(sp.sort) as
    | "newest"
    | "price_asc"
    | "price_desc"
    | undefined;

  const data = await getListings({
    q,
    category,
    condition,
    sort,
    limit: 24,
  });

  const current = { q, category, condition, sort };

  function href(next: Record<string, string | undefined>) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries({ ...current, ...next })) {
      if (value) params.set(key, value);
    }
    const query = params.toString();
    return query ? `/listings?${query}` : "/listings";
  }

  const heading = q
    ? `Results for “${q}”`
    : category
      ? `${CATEGORY_LABELS[category as keyof typeof CATEGORY_LABELS] ?? category} in Bangalore`
      : "All Apple products in Bangalore";

  const sortOptions = [
    { value: "newest", label: "Newest" },
    { value: "price_asc", label: "Price: low to high" },
    { value: "price_desc", label: "Price: high to low" },
  ] as const;

  return (
    <PageShell className="space-y-6">
      <div className="space-y-1">
        <nav className="text-xs text-muted-foreground" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-foreground">
            Home
          </Link>
          <span className="mx-1.5">/</span>
          <span>Listings</span>
        </nav>
        <h1 className="text-2xl font-semibold">{heading}</h1>
        <p className="text-sm text-muted-foreground">
          {data.total} {data.total === 1 ? "listing" : "listings"} available
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Link href={href({ category: undefined })}>
          <Badge variant={category ? "outline" : "verified"}>All</Badge>
        </Link>
        {CATEGORIES.map((item) => (
          <Link key={item.slug} href={href({ category: item.slug })}>
            <Badge variant={category === item.slug ? "verified" : "outline"}>
              {item.label}
            </Badge>
          </Link>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-y border-border py-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <SlidersHorizontal className="h-4 w-4" />
          Filters
          <span className="text-xs">(coming soon)</span>
        </div>
        <div className="flex items-center gap-1.5">
          {sortOptions.map((option) => (
            <Link
              key={option.value}
              href={href({ sort: option.value === "newest" ? undefined : option.value })}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                (sort ?? "newest") === option.value
                  ? "bg-surface-strong text-foreground"
                  : "text-muted-foreground hover:bg-surface",
              )}
            >
              {option.label}
            </Link>
          ))}
        </div>
      </div>

      {data.items.length > 0 ? (
        <ListingGrid listings={data.items} />
      ) : (
        <div className="rounded-card border border-dashed border-border px-6 py-16 text-center">
          <p className="text-base font-medium">No listings found</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Try a different category or search term.
          </p>
          <Link
            href="/listings"
            className="mt-4 inline-flex h-10 items-center rounded-lg bg-brand px-4 text-sm font-medium text-brand-foreground hover:bg-brand/90"
          >
            Clear filters
          </Link>
        </div>
      )}
    </PageShell>
  );
}
