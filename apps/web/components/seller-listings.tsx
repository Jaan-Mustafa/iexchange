"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ListingStatusBadge } from "@/components/listing-status-badge";
import { API_URL, fetchMe, getToken } from "@/lib/auth";
import { formatPrice, timeAgo } from "@/lib/utils";
import type { Listing } from "@/lib/types";

const EDITABLE = ["draft", "pending_review", "rejected"];
const VIEWABLE = ["active", "sold"];
const REMOVABLE = ["draft", "pending_review", "active", "rejected"];

export function SellerListings() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [items, setItems] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!getToken()) {
      router.replace("/login?next=/account/listings");
      return;
    }

    fetchMe().then((user) => {
      if (!user) {
        router.replace("/login?next=/account/listings");
        return;
      }
      setReady(true);
    });
  }, [router]);

  const load = useCallback(async () => {
    const token = getToken();
    if (!token) return;
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_URL}/me/listings`, {
        headers: { authorization: `Bearer ${token}` },
      });
      const data = (await response.json().catch(() => ({}))) as {
        items?: Listing[];
        error?: string;
      };
      if (!response.ok || !data.items) {
        setError("Could not load your listings. Please try again.");
        return;
      }
      setItems(data.items);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (ready) void load();
  }, [ready, load]);

  async function setStatus(id: string, status: "sold" | "removed") {
    const message =
      status === "sold"
        ? "Mark this listing as sold? Buyers will no longer be able to contact you."
        : "Remove this listing? Its photos will be deleted and it will disappear from search.";
    if (!window.confirm(message)) return;

    const token = getToken();
    if (!token) return;

    setBusy(id);
    setError(null);

    try {
      const response = await fetch(`${API_URL}/listings/${id}/status`, {
        method: "PATCH",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) {
        setError("Could not update the listing. Please try again.");
        return;
      }
      await load();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(null);
    }
  }

  if (!ready || loading) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading your listings…
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">My listings</h1>
          <p className="text-sm text-muted-foreground">
            Manage status, photos and edits. Rejected listings can be fixed and
            resubmitted.
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/account">Account settings</Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/post">
              <Plus className="h-4 w-4" />
              New listing
            </Link>
          </Button>
        </div>
      </header>

      {error && (
        <p className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
          {error}
        </p>
      )}

      {items.length === 0 ? (
        <div className="rounded-card border border-border p-8 text-center">
          <p className="font-medium">No listings yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Post your first device to start receiving buyer enquiries.
          </p>
          <Button asChild className="mt-4">
            <Link href="/post">Post a listing</Link>
          </Button>
        </div>
      ) : (
        <ul className="divide-y divide-border rounded-card border border-border">
          {items.map((listing) => (
            <li key={listing.id} className="p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 gap-3">
                  <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-surface">
                    {listing.images[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={listing.images[0].thumbUrl}
                        alt={`${listing.title} – photo 1`}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[10px] text-muted-foreground">
                        No photo
                      </div>
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate font-medium">{listing.title}</p>
                      <ListingStatusBadge status={listing.status} />
                    </div>
                    <p className="truncate text-sm text-muted-foreground">
                      {formatPrice(listing.price)} ·{" "}
                      {listing.area ?? listing.city}
                      {listing.updatedAt
                        ? ` · updated ${timeAgo(listing.updatedAt)}`
                        : ""}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {listing.images.length} photo
                      {listing.images.length === 1 ? "" : "s"}
                      {listing.status === "pending_review"
                        ? " · usually reviewed within 24 hours"
                        : ""}
                    </p>
                    {listing.status === "rejected" &&
                      listing.rejectionReason && (
                        <p className="mt-2 rounded-lg bg-danger-soft px-2.5 py-1.5 text-xs text-danger">
                          Rejected: {listing.rejectionReason}
                        </p>
                      )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {EDITABLE.includes(listing.status) && (
                    <Button asChild size="sm">
                      <Link href={`/account/listings/${listing.id}/edit`}>
                        {listing.status === "rejected" ? "Fix & resubmit" : "Edit"}
                      </Link>
                    </Button>
                  )}
                  {VIEWABLE.includes(listing.status) && (
                    <Button asChild size="sm" variant="outline">
                      <Link href={`/listings/${listing.id}`}>View</Link>
                    </Button>
                  )}
                  {listing.status === "active" && (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busy === listing.id}
                      onClick={() => setStatus(listing.id, "sold")}
                    >
                      Mark sold
                    </Button>
                  )}
                  {REMOVABLE.includes(listing.status) && (
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={busy === listing.id}
                      onClick={() => setStatus(listing.id, "removed")}
                    >
                      Remove
                    </Button>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
