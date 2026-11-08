import Link from "next/link";
import {
  BatteryFull,
  Cable,
  Headphones,
  Heart,
  Laptop,
  MapPin,
  ShieldCheck,
  Smartphone,
  Tablet,
  Watch,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { CONDITION_LABELS } from "@iexchange/shared";
import { cn, formatPrice, timeAgo } from "@/lib/utils";
import type { Listing } from "@/lib/types";

const ICONS: Record<string, LucideIcon> = {
  iphones: Smartphone,
  macbooks: Laptop,
  ipads: Tablet,
  watches: Watch,
  airpods: Headphones,
  accessories: Cable,
};

export function ListingCard({ listing }: { listing: Listing }) {
  const Icon = ICONS[listing.category] ?? Smartphone;
  const condition =
    CONDITION_LABELS[listing.condition] ?? listing.condition;

  return (
    <Link
      href={`/listings/${listing.id}`}
      className="group block overflow-hidden rounded-card border border-border bg-background transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
    >
      <div className="relative aspect-[4/3] bg-surface">
        {listing.images[0] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={listing.images[0].thumbUrl}
            alt={`${listing.title} – photo 1`}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Icon className="h-12 w-12 text-muted-foreground/30" />
          </div>
        )}
        <div className="absolute left-2 top-2 flex flex-wrap gap-1">
          {listing.activationLockFree && (
            <Badge variant="verified">
              <ShieldCheck className="h-3 w-3" />
              Unlocked
            </Badge>
          )}
          {listing.batteryHealth !== null && (
            <Badge variant="success">
              <BatteryFull className="h-3 w-3" />
              {listing.batteryHealth}%
            </Badge>
          )}
        </div>
        <span
          aria-hidden="true"
          className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-background/90 text-muted-foreground shadow-sm"
        >
          <Heart className="h-4 w-4" />
        </span>
      </div>

      <div className="space-y-2 p-3">
        <div className="flex items-baseline justify-between gap-2">
          <span className="tnum text-base font-semibold">
            {formatPrice(listing.price)}
          </span>
          <span className="shrink-0 text-xs text-muted-foreground">
            {timeAgo(listing.createdAt)}
          </span>
        </div>

        <h3 className="line-clamp-2 text-sm font-medium leading-snug">
          {listing.title}
        </h3>

        <div className="flex flex-wrap gap-1">
          <Badge variant="outline">{condition}</Badge>
          {listing.storage && (
            <Badge variant="outline">{listing.storage}</Badge>
          )}
          {listing.hasWarranty && (
            <Badge variant="outline">Warranty</Badge>
          )}
        </div>

        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="h-3.5 w-3.5" />
          {listing.area ?? listing.city}
        </div>
      </div>
    </Link>
  );
}

export function ListingGrid({
  listings,
  className,
}: {
  listings: Listing[];
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4",
        className,
      )}
    >
      {listings.map((listing) => (
        <ListingCard key={listing.id} listing={listing} />
      ))}
    </div>
  );
}
