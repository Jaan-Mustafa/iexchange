import type { Metadata } from "next";
import Link from "next/link";
import { CATEGORIES, CATEGORY_LABELS } from "@iexchange/shared";
import { JsonLd } from "@/components/json-ld";
import { ListingsExplorer } from "@/components/listings-explorer";
import { PageShell } from "@/components/page-shell";
import { getListings } from "@/lib/api";
import { ALL_LISTINGS_SEO, CATEGORY_SEO } from "@/lib/listings-seo";
import { SITE_URL } from "@/lib/seo";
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
  const canonical = q
    ? "/listings"
    : category
      ? `/listings?category=${category}`
      : "/listings";

  const seo = category ? CATEGORY_SEO[category] : undefined;

  return {
    title: seo
      ? seo.title
      : label
        ? `${label} in Bangalore`
        : ALL_LISTINGS_SEO.title,
    description: seo?.description ?? ALL_LISTINGS_SEO.description,
    alternates: { canonical },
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

  const canonical = q
    ? `${SITE_URL}/listings`
    : category
      ? `${SITE_URL}/listings?category=${category}`
      : `${SITE_URL}/listings`;

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      ...(data.items.length > 0
        ? [
            {
              "@type": "ItemList",
              name: heading,
              numberOfItems: data.items.length,
              itemListElement: data.items.map((listing, index) => ({
                "@type": "ListItem",
                position: index + 1,
                url: `${SITE_URL}/listings/${listing.id}`,
              })),
            },
          ]
        : []),
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: `${SITE_URL}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: heading,
            item: canonical,
          },
        ],
      },
    ],
  };

  return (
    <>
      <JsonLd data={structuredData} />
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
        {category && CATEGORY_SEO[category] ? (
          <p className="mt-3 max-w-3xl text-[14px] leading-relaxed text-muted-foreground">
            {CATEGORY_SEO[category].intro}{" "}
            <Link
              href={`/blog/${CATEGORY_SEO[category].guideSlug}`}
              className="font-medium text-brand underline underline-offset-2 transition-colors hover:text-brand-hover"
            >
              {CATEGORY_SEO[category].title.replace("Second-hand ", "").replace("Used ", "")} buying guide
            </Link>
            .
          </p>
        ) : !category && !q ? (
          <p className="mt-3 max-w-3xl text-[14px] leading-relaxed text-muted-foreground">
            {ALL_LISTINGS_SEO.intro}
          </p>
        ) : null}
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

      <ListingsExplorer
        key={`${q ?? ""}-${category ?? ""}-${condition ?? ""}-${sort ?? ""}`}
        emptyGuideHref={
          category && CATEGORY_SEO[category]
            ? `/blog/${CATEGORY_SEO[category].guideSlug}`
            : undefined
        }
        emptyLabel={
          category
            ? (CATEGORY_LABELS[category as keyof typeof CATEGORY_LABELS] ??
              category).toLowerCase()
            : undefined
        }
        initialData={data}
        initialSort={
          sort === "price_asc" || sort === "price_desc" ? sort : "newest"
        }
        filters={{ q, category, condition }}
      />
      </PageShell>
    </>
  );
}
