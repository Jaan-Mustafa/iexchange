import Link from "next/link";
import { Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { CONDITION_LABELS } from "@iexchange/shared";
import { cn, formatPrice, timeAgo } from "@/lib/utils";
import type { Listing } from "@/lib/types";

export function ListingCard({ listing }: { listing: Listing }) {
  const condition = CONDITION_LABELS[listing.condition] ?? listing.condition;
  const area = listing.area?.trim() || listing.city;
  const meta = [
    listing.distanceKm !== undefined
      ? `${listing.distanceKm} km away`
      : area,
    listing.distanceKm !== undefined ? area : null,
    listing.storage,
    listing.batteryHealth !== null ? `${listing.batteryHealth}% battery` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <Link
      href={`/listings/${listing.id}`}
      className="group block focus-visible:outline-none"
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-[18px] bg-surface">
        {listing.images[0] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={listing.images[0].thumbUrl}
            alt={`${listing.title} – photo 1`}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.015]"
          />
        ) : (
          <div className="flex h-full w-full items-end p-5">
            <span className="text-[15px] font-medium text-muted-foreground/60">
              {listing.model}
            </span>
          </div>
        )}

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <Badge variant="outline">{condition}</Badge>
          {listing.activationLockFree && (
            <Badge variant="outline">
              <Check className="h-3 w-3" />
              Unlocked
            </Badge>
          )}
        </div>
        {listing.sellerType ? (
          <span className="absolute right-3 top-3">
            <Badge
              variant={listing.sellerType === "dealer" ? "verified" : "outline"}
            >
              {listing.sellerType === "dealer"
                ? (listing.dealer?.shopName ?? "Dealer")
                : "Individual"}
            </Badge>
          </span>
        ) : null}
      </div>

      <div className="mt-3">
        <div className="flex items-baseline justify-between gap-3">
          <span className="tnum text-[17px] font-semibold">
            {formatPrice(listing.price)}
          </span>
          <span className="shrink-0 text-[12px] text-muted-foreground">
            {timeAgo(listing.createdAt)}
          </span>
        </div>
        <h3 className="mt-1 line-clamp-2 text-[15px] leading-snug">
          {listing.title}
        </h3>
        <p className="mt-1 line-clamp-1 text-[13px] text-muted-foreground">
          {meta}
        </p>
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
        "grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4",
        className,
      )}
    >
      {listings.map((listing) => (
        <ListingCard key={listing.id} listing={listing} />
      ))}
    </div>
  );
}
