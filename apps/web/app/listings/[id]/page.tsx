import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BatteryFull,
  CalendarDays,
  Flag,
  Lock,
  MapPin,
  ShieldCheck,
  Store,
} from "lucide-react";
import { CONDITION_LABELS } from "@iexchange/shared";
import { ContactActions } from "@/components/contact-actions";
import { ListingGallery } from "@/components/listing-gallery";
import { PageShell } from "@/components/page-shell";
import { Badge } from "@/components/ui/badge";
import { getListing } from "@/lib/api";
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
  return {
    title: listing.title,
    description:
      listing.description ??
      `${listing.title} in ${listing.area ?? listing.city} for ${formatPrice(listing.price)}.`,
    openGraph: {
      title: listing.title,
      description: `${formatPrice(listing.price)} · ${listing.area ?? listing.city}`,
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
  const phoneVisible = contactable && Boolean(listing.seller?.phoneVisible);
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

  return (
    <PageShell className="space-y-5">
      <nav className="text-xs text-muted-foreground" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-foreground">
          Home
        </Link>
        <span className="mx-1.5">/</span>
        <Link href="/listings" className="hover:text-foreground">
          Listings
        </Link>
        <span className="mx-1.5">/</span>
        <span className="line-clamp-1 inline">{listing.title}</span>
      </nav>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          {listing.images.length > 0 ? (
            <ListingGallery images={listing.images} title={listing.title}>
            <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
              <Badge variant="verified">
                <ShieldCheck className="h-3 w-3" />
                Verified
              </Badge>
              {listing.batteryHealth !== null && (
                <Badge variant="success">
                  <BatteryFull className="h-3 w-3" />
                  Battery {listing.batteryHealth}%
                </Badge>
              )}
              {listing.activationLockFree && (
                <Badge variant="success">
                  <Lock className="h-3 w-3" />
                  Unlocked
                </Badge>
              )}
            </div>
            </ListingGallery>
          ) : (
            <div className="relative aspect-[4/3] overflow-hidden rounded-card border border-border bg-surface">
              <div className="flex h-full w-full items-center justify-center">
                <div className="text-center">
                  <Store className="mx-auto h-12 w-12 text-muted-foreground/25" />
                  <p className="mt-2 text-sm text-muted-foreground">
                    No photos yet
                  </p>
                </div>
              </div>
            <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
              <Badge variant="verified">
                <ShieldCheck className="h-3 w-3" />
                Verified
              </Badge>
              {listing.batteryHealth !== null && (
                <Badge variant="success">
                  <BatteryFull className="h-3 w-3" />
                  Battery {listing.batteryHealth}%
                </Badge>
              )}
              {listing.activationLockFree && (
                <Badge variant="success">
                  <Lock className="h-3 w-3" />
                  Unlocked
                </Badge>
              )}
            </div>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <h1 className="text-2xl font-semibold">{listing.title}</h1>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  {listing.area ?? listing.city}
                </span>
                <span className="inline-flex items-center gap-1">
                  <CalendarDays className="h-4 w-4" />
                  Posted {timeAgo(listing.createdAt)}
                </span>
                <span className="tnum">Ad ID {listing.id.slice(-8)}</span>
              </div>
            </div>

            <div className="rounded-card border border-border">
              <h2 className="border-b border-border px-4 py-3 text-sm font-semibold">
                Overview
              </h2>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 p-4 sm:grid-cols-4">
                {specs.map((spec) => (
                  <div key={spec.label}>
                    <dt className="text-xs text-muted-foreground">
                      {spec.label}
                    </dt>
                    <dd className="mt-0.5 text-sm font-medium">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {listing.description && (
              <div className="rounded-card border border-border">
                <h2 className="border-b border-border px-4 py-3 text-sm font-semibold">
                  Description
                </h2>
                <p className="whitespace-pre-line p-4 text-sm leading-relaxed text-muted-foreground">
                  {listing.description}
                </p>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              <Link
                href="/safety"
                className="inline-flex items-center gap-1.5 hover:text-foreground"
              >
                <Flag className="h-3.5 w-3.5" />
                Report this ad
              </Link>
              <span aria-hidden="true">·</span>
              <span>Never pay in advance. Inspect the device before paying.</span>
            </div>
          </div>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-card border border-border p-4">
            <p className="tnum text-3xl font-semibold">
              {formatPrice(listing.price)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {condition} · {listing.area ?? listing.city}
            </p>

            <div className="mt-4">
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
            </div>
          </div>

          <div className="rounded-card border border-border p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Seller
            </p>
            <div className="mt-2 flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-surface text-sm font-semibold">
                {sellerName.slice(0, 1).toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{sellerName}</p>
                <p className="text-xs text-muted-foreground">
                  {listing.seller?.dealer ? "Verified dealer" : "Individual seller"}
                </p>
              </div>
            </div>
            {listing.seller?.dealer && (
              <Link
                href={`/dealers/${listing.seller.dealer.slug}`}
                className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline"
              >
                <Store className="h-3.5 w-3.5" />
                Visit {listing.seller.dealer.shopName}
              </Link>
            )}
            <div className="mt-3 rounded-lg bg-surface px-3 py-2 text-xs text-muted-foreground">
              Meet in a public place and verify Activation Lock and battery
              health in person.
            </div>
          </div>
        </aside>
      </div>
    </PageShell>
  );
}
