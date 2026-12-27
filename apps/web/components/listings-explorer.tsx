"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Loader2, MapPin, X } from "lucide-react";
import { DISTANCE_RADII_KM } from "@iexchange/shared";
import { Button } from "@/components/ui/button";
import { ListingGrid } from "@/components/listing-card";
import { API_URL } from "@/lib/auth";
import {
  clearSavedLocation,
  loadSavedLocation,
  saveLocation,
  type SavedLocation,
} from "@/lib/location";
import { cn } from "@/lib/utils";
import type { ListingsResponse } from "@/lib/types";

type Sort = "newest" | "price_asc" | "price_desc" | "distance";

const SORTS: { value: Sort; label: string }[] = [
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
];

function queryString(
  filters: { q?: string; category?: string; condition?: string },
  sort: Sort,
  location: SavedLocation | null,
  radiusKm: number,
): string {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.category) params.set("category", filters.category);
  if (filters.condition) params.set("condition", filters.condition);
  params.set("sort", sort);
  params.set("limit", "24");
  if (location) {
    params.set("lat", String(location.lat));
    params.set("lng", String(location.lng));
    params.set("radiusKm", String(radiusKm));
  }
  return params.toString();
}

export function ListingsExplorer({
  initialData,
  initialSort,
  filters,
  emptyGuideHref,
  emptyLabel,
}: {
  initialData: ListingsResponse;
  initialSort: Sort;
  filters: { q?: string; category?: string; condition?: string };
  emptyGuideHref?: string;
  emptyLabel?: string;
}) {
  const [data, setData] = useState(initialData);
  const [sort, setSort] = useState<Sort>(initialSort);
  const [location, setLocation] = useState<SavedLocation | null>(null);
  const [radius, setRadius] = useState(25);
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const initialized = useRef(false);

  const fetchListings = useCallback(
    async (
      nextSort: Sort,
      nextLocation: SavedLocation | null,
      nextRadius: number,
    ) => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(
          `${API_URL}/listings?${queryString(filters, nextSort, nextLocation, nextRadius)}`,
        );
        const payload = (await response.json().catch(() => ({}))) as
          | ListingsResponse
          | { error?: string };
        if (!response.ok || !("items" in payload)) {
          setError("Could not load listings. Please try again.");
          return;
        }
        setData(payload);
        setSort(nextSort);
      } catch {
        setError("Network error. Please try again.");
      } finally {
        setLoading(false);
      }
    },
    [filters],
  );

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    const saved = loadSavedLocation();
    if (!saved) return;
    setLocation(saved);
    setRadius(saved.radiusKm);
    void fetchListings("distance", saved, saved.radiusKm);
  }, [fetchListings]);

  function requestLocation() {
    if (!("geolocation" in navigator)) {
      setError("Location is not available in this browser.");
      return;
    }

    setLocating(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const saved = saveLocation(
          position.coords.latitude,
          position.coords.longitude,
          25,
        );
        setLocation(saved);
        setRadius(saved.radiusKm);
        setLocating(false);
        void fetchListings("distance", saved, saved.radiusKm);
      },
      () => {
        setLocating(false);
        setError("Location permission was denied. You can still browse by city.");
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 },
    );
  }

  function changeRadius(nextRadius: number) {
    setRadius(nextRadius);
    if (location) {
      const saved = saveLocation(location.lat, location.lng, nextRadius);
      setLocation(saved);
      void fetchListings(sort, saved, nextRadius);
    }
  }

  function clearLocation() {
    clearSavedLocation();
    setLocation(null);
    setError(null);
    void fetchListings("newest", null, radius);
  }

  function changeSort(nextSort: Sort) {
    void fetchListings(nextSort, location, radius);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-4">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          {!location ? (
            <Button
              variant="outline"
              size="sm"
              onClick={requestLocation}
              disabled={locating}
            >
              {locating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <MapPin className="h-3.5 w-3.5" />
              )}
              {locating ? "Finding location…" : "Use my location"}
            </Button>
          ) : (
            <>
              <span className="text-[13px] text-muted-foreground">Within</span>
              <div className="flex flex-wrap gap-1">
                {DISTANCE_RADII_KM.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => changeRadius(option)}
                    className={cn(
                      "rounded-full px-3 py-1.5 text-[12px] font-medium transition-colors",
                      radius === option
                        ? "bg-foreground text-white"
                        : "bg-surface text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {option} km
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={clearLocation}
                className="inline-flex items-center gap-1 rounded-full px-2 py-1.5 text-[12px] text-muted-foreground hover:text-foreground"
              >
                <X className="h-3 w-3" />
                Clear
              </button>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {SORTS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => changeSort(option.value)}
              className={cn(
                "rounded-full px-3 py-1.5 text-[12px] font-medium transition-colors",
                sort === option.value
                  ? "bg-surface-strong text-foreground"
                  : "text-muted-foreground hover:bg-surface",
              )}
            >
              {option.label}
            </button>
          ))}
          {location && (
            <button
              type="button"
              onClick={() => changeSort("distance")}
              className={cn(
                "rounded-full px-3 py-1.5 text-[12px] font-medium transition-colors",
                sort === "distance"
                  ? "bg-surface-strong text-foreground"
                  : "text-muted-foreground hover:bg-surface",
              )}
            >
              Distance
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-muted-foreground">
        <p>
          {loading ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Finding listings…
            </span>
          ) : (
            <>
              {data.total} {data.total === 1 ? "listing" : "listings"}
              {location ? ` within ${radius} km` : " · Bangalore"}
            </>
          )}
        </p>
        {location && (
          <p className="inline-flex items-center gap-1 text-[12px]">
            <MapPin className="h-3 w-3" />
            Using your saved location
          </p>
        )}
      </div>

      {error && (
        <p className="rounded-lg bg-danger-soft px-3 py-2 text-[13px] text-danger">
          {error}
        </p>
      )}

      {data.items.length > 0 ? (
        <ListingGrid listings={data.items} />
      ) : (
        !loading && (
          <div className="rounded-[24px] bg-surface px-6 py-16 text-center">
            <p className="text-[19px] font-semibold">
              {emptyLabel
                ? `No ${emptyLabel} listings right now`
                : "No listings found"}
            </p>
            <p className="mx-auto mt-1.5 max-w-md text-[14px] leading-relaxed text-muted-foreground">
              {location
                ? "Try a wider radius or a different category."
                : emptyLabel
                  ? "New listings are reviewed before they appear — check back soon, or list your device today."
                  : "Try a different category or search term."}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <Link
                href="/post"
                className="inline-flex h-10 items-center rounded-full bg-foreground px-5 text-[13px] font-medium text-white transition-colors hover:bg-black"
              >
                List your device
              </Link>
              {emptyGuideHref ? (
                <Link
                  href={emptyGuideHref}
                  className="inline-flex h-10 items-center rounded-full border border-border px-5 text-[13px] font-medium transition-colors hover:bg-background"
                >
                  Read the buying guide
                </Link>
              ) : (
                <Link
                  href="/listings"
                  className="inline-flex h-10 items-center rounded-full border border-border px-5 text-[13px] font-medium transition-colors hover:bg-background"
                >
                  Clear filters
                </Link>
              )}
            </div>
          </div>
        )
      )}
    </div>
  );
}
