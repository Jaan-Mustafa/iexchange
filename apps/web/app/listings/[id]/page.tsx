import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, MapPin, Store } from "lucide-react";
import { CONDITION_LABELS } from "@iexchange/shared";
import { ContactActions } from "@/components/contact-actions";
import { JsonLd } from "@/components/json-ld";
import { ListingGallery } from "@/components/listing-gallery";
import { MessageSellerButton } from "@/components/message-seller-button";
import { OwnerListingActions } from "@/components/owner-listing-actions";
import { PageShell } from "@/components/page-shell";
import { ReportListing } from "@/components/report-listing";
import { Badge } from "@/components/ui/badge";
import { getListing } from "@/lib/api";
import { SITE_URL } from "@/lib/seo";
import { formatPrice, timeAgo } from "@/lib/utils";

type Params = Promise<{ id: string }>;

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { id } = await params;
  const listing = await getListing(id);
  if (!listing) return { title: "Listing not found" };
  const description =
    listing.description?.trim() ||
    `${listing.title} in ${listing.area?.trim() || listing.city} for ${formatPrice(listing.price)}.`;
  return {
    title: listing.title,
    alternates: { canonical: `/listings/${listing.id}` },
    description,
    openGraph: {
      title: listing.title,
      description: `${formatPrice(listing.price)} · ${listing.area?.trim() || listing.city}`,
    },
  };
}

export default async function ListingPage({ params }: { params: Params }) {
  const { id } = await params;
  const listing = await getListing(id);
  if (!listing) notFound();

  const condition =
    CONDITION_LABELS[listing.condition] ?? listing.condition;
  const contactable =
    listing.status === "active" && listing.activationLockFree !== false;
  const isDealer = listing.seller?.sellerType === "dealer";
  const phoneVisible =
    isDealer && contactable && Boolean(listing.seller?.phoneVisible);
  const sellerName = listing.seller?.name ?? "IExchange seller";

  const specs = [
    { label: "Model", value: listing.model },
    { label: "Storage", value: listing.storage },
    { label: "Colour", value: listing.color },
    { label: "Condition", value: condition },
    {
      label: "Battery health",
      value:
        listing.batteryHealth !== null ? `${listing.batteryHealth}%` : null,
    },
    {
      label: "Activation Lock",
      value:
        listing.activationLockFree === null
          ? null
          : listing.activationLockFree
            ? "OFF"
            : "ON",
    },
    { label: "Bill", value: listing.hasBill ? "Available" : "Not available" },
    {
      label: "Warranty",
      value: listing.hasWarranty ? "Under warranty" : "Out of warranty",
    },
  ].filter((spec) => spec.value);

  const canonical = `${SITE_URL}/listings/${listing.id}`;
  const availability =
    listing.status === "active"
      ? "https://schema.org/InStock"
      : listing.status === "sold"
        ? "https://schema.org/SoldOut"
        : "https://schema.org/OutOfStock";
  const sellerDealer = listing.seller?.dealer;

  const additionalProperty = [
    listing.storage
      ? { "@type": "PropertyValue", name: "Storage", value: listing.storage }
      : null,
    listing.batteryHealth !== null
      ? {
          "@type": "PropertyValue",
          name: "Battery health",
          value: `${listing.batteryHealth}%`,
        }
      : null,
    listing.activationLockFree !== null
      ? {
          "@type": "PropertyValue",
          name: "Activation Lock",
          value: listing.activationLockFree ? "OFF" : "ON",
        }
      : null,
  ].filter(Boolean);

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        "@id": `${canonical}#product`,
        name: listing.title,
        description:
          listing.description?.trim() ||
          `${listing.title} in ${listing.area?.trim() || listing.city} for ${formatPrice(listing.price)}.`,
        ...(listing.images.length > 0
          ? { image: listing.images.map((image) => image.url) }
          : {}),
        sku: listing.id,
        brand: { "@type": "Brand", name: "Apple" },
        model: listing.model,
        ...(listing.color ? { color: listing.color } : {}),
        category: listing.category,
        itemCondition: "https://schema.org/UsedCondition",
        ...(additionalProperty.length > 0
          ? { additionalProperty }
          : {}),
        offers: {
          "@type": "Offer",
          url: canonical,
          price: listing.price,
          priceCurrency: "INR",
          availability,
          itemCondition: "https://schema.org/UsedCondition",
          seller: sellerDealer
            ? {
                "@type": "Organization",
                name: sellerDealer.shopName,
                url: `${SITE_URL}/dealers/${sellerDealer.slug}`,
              }
            : { "@type": "Person", name: sellerName },
        },
      },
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
            name: "Listings",
            item: `${SITE_URL}/listings`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: listing.title,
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
      <nav
        className="text-[12px] text-muted-foreground"
        aria-label="Breadcrumb"
      >
        <Link href="/" className="transition-colors hover:text-foreground">
          Home
        </Link>
        <span className="mx-1.5">/</span>
        <Link
          href="/listings"
          className="transition-colors hover:text-foreground"
        >
          Listings
        </Link>
        <span className="mx-1.5">/</span>
        <span className="line-clamp-1 inline">{listing.title}</span>
      </nav>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="h1-type max-w-4xl">{listing.title}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" />
              {listing.area?.trim() || listing.city}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5" />
              {timeAgo(listing.createdAt)}
            </span>
            <span className="tnum">Ad {listing.id.slice(-8)}</span>
          </div>
        </div>
        <OwnerListingActions
          listingId={listing.id}
          sellerId={listing.sellerId}
          status={listing.status}
        />
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_370px] lg:items-start lg:gap-12">
        <div className="min-w-0 lg:col-start-1 lg:row-start-1">
          {listing.images.length > 0 ? (
            <ListingGallery images={listing.images} title={listing.title}>
              <div className="absolute left-4 top-4">
                <Badge variant="outline">{condition}</Badge>
              </div>
            </ListingGallery>
          ) : (
            <div className="flex aspect-[4/3] items-end rounded-[24px] bg-surface p-6">
              <p className="text-[15px] text-muted-foreground">
                No photos yet · {listing.model}
              </p>
            </div>
          )}
        </div>

        <aside className="space-y-7 lg:sticky lg:top-20 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
          <div>
            <p className="tnum text-[32px] font-semibold tracking-[-0.02em]">
              {formatPrice(listing.price)}
            </p>
            <p className="mt-1 text-[13px] text-muted-foreground">
              {condition} · {listing.area?.trim() || listing.city}
            </p>
          </div>

          <MessageSellerButton
            listingId={listing.id}
            sellerId={listing.sellerId}
            status={listing.status}
          />

          {isDealer ? (
            <ContactActions
              listingId={listing.id}
              phoneVisible={phoneVisible}
              phoneMasked={listing.seller?.phoneMasked ?? null}
              title={listing.title}
              price={listing.price}
              disabledReason={
                contactable
                  ? undefined
                  : "Contact is unavailable for this listing."
              }
            />
          ) : (
            <p className="rounded-lg bg-surface px-3 py-2 text-[12px] leading-relaxed text-muted-foreground">
              This is an individual seller — message them in chat. Phone
              numbers are shared inside the chat if you both agree.
            </p>
          )}

          <div className="border-t border-border/70 pt-7">
            <p className="text-[12px] text-muted-foreground">Seller</p>
            <div className="mt-3 flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface text-[13px] font-semibold">
                {sellerName.slice(0, 1).toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[15px] font-medium">{sellerName}</p>
                <p className="text-[12px] text-muted-foreground">
                  {isDealer ? "Dealer" : "Individual seller"}
                </p>
              </div>
            </div>
            {listing.seller?.dealer && (
              <Link
                href={`/dealers/${listing.seller.dealer.slug}`}
                className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-medium text-brand transition-colors hover:text-brand-hover"
              >
                <Store className="h-3.5 w-3.5" />
                {listing.seller.dealer.shopName}
              </Link>
            )}
          </div>

          <p className="text-[12px] leading-relaxed text-muted-foreground">
            Meet in a public place. Check Activation Lock and battery health in
            person before paying.
          </p>
        </aside>

        <div className="min-w-0 space-y-10 lg:col-start-1 lg:row-start-2">
          <section>
            <h2 className="text-[20px] font-semibold tracking-[-0.01em]">
              Details
            </h2>
            <dl className="mt-4 grid grid-cols-2 gap-x-8 sm:grid-cols-3">
              {specs.map((spec) => (
                <div
                  key={spec.label}
                  className="border-b border-border/70 py-3"
                >
                  <dt className="text-[12px] text-muted-foreground">
                    {spec.label}
                  </dt>
                  <dd className="mt-0.5 text-[15px]">{spec.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          {listing.description && (
            <section>
              <h2 className="text-[20px] font-semibold tracking-[-0.01em]">
                Description
              </h2>
              <p className="mt-3 max-w-2xl whitespace-pre-line text-[15px] leading-relaxed text-muted-foreground">
                {listing.description}
              </p>
            </section>
          )}

          <div className="flex flex-wrap items-center gap-3 border-t border-border/70 pt-5 text-[12px] text-muted-foreground">
            <ReportListing listingId={listing.id} />
            <span aria-hidden="true">·</span>
            <span>Never pay in advance. Inspect the device before paying.</span>
          </div>
        </div>
      </div>
      </PageShell>
    </>
  );
}
