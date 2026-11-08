import type { Metadata } from "next";
import Link from "next/link";
import { CATEGORIES, CATEGORY_LABELS } from "@iexchange/shared";
import { ListingGrid } from "@/components/listing-card";
import { PageShell } from "@/components/page-shell";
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
    <PageShell className="space-y-8">
      <div>
        <nav
          className="text-[12px] text-muted-foreground"
          aria-label="Breadcrumb"
        >
          <Link href="/" className="transition-colors hover:text-foreground">
            Home
          </Link>
          <span className="mx-1.5">/</span>
          <span>Listings</span>
        </nav>
        <h1 className="h1-type gradient-title mt-3">{heading}</h1>
        <p className="mt-2 text-[14px] text-muted-foreground">
          {data.total} {data.total === 1 ? "listing" : "listings"} · Bangalore
        </p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        <Link
          href={href({ category: undefined })}
          className={cn(
            "shrink-0 rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors",
            !category
              ? "bg-foreground text-white"
              : "bg-surface text-muted-foreground hover:text-foreground",
          )}
        >
          All
        </Link>
        {CATEGORIES.map((item) => (
          <Link
            key={item.slug}
            href={href({ category: item.slug })}
            className={cn(
              "shrink-0 rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors",
              category === item.slug
                ? "bg-foreground text-white"
                : "bg-surface text-muted-foreground hover:text-foreground",
            )}
          >
            {item.label}
          </Link>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-4">
        <p className="text-[13px] text-muted-foreground">
          Sorted by{" "}
          <span className="text-foreground">
            {sortOptions.find((option) => option.value === (sort ?? "newest"))
              ?.label ?? "Newest"}
          </span>
        </p>
        <div className="flex items-center gap-1">
          {sortOptions.map((option) => (
            <Link
              key={option.value}
              href={href({
                sort: option.value === "newest" ? undefined : option.value,
              })}
              className={cn(
                "rounded-full px-3 py-1.5 text-[12px] font-medium transition-colors",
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
        <div className="rounded-[24px] bg-surface px-6 py-16 text-center">
          <p className="text-[19px] font-semibold">No listings found</p>
          <p className="mt-1.5 text-[14px] text-muted-foreground">
            Try a different category or search term.
          </p>
          <Link
            href="/listings"
            className="mt-5 inline-flex h-10 items-center rounded-full bg-brand px-5 text-[13px] font-medium text-white transition-colors hover:bg-brand-hover"
          >
            Clear filters
          </Link>
        </div>
      )}
    </PageShell>
  );
}
