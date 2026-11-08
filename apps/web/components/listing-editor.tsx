"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Loader2,
  Star,
  X,
} from "lucide-react";
import {
  MAX_IMAGE_BYTES,
  MAX_LISTING_IMAGES,
} from "@iexchange/shared";
import { Button } from "@/components/ui/button";
import {
  ListingFields,
  type ListingFieldsValue,
} from "@/components/listing-fields";
import { ListingStatusBadge } from "@/components/listing-status-badge";
import { API_URL, getToken } from "@/lib/auth";
import type { Listing, ListingImage } from "@/lib/types";

const EDITABLE = ["draft", "pending_review", "rejected", "active"];

const ERROR_MESSAGES: Record<string, string> = {
  image_too_large: "One photo is too large (max 5 MB).",
  invalid_image: "One file is not a valid JPEG, PNG or WebP image.",
  too_many_images: `You can add up to ${MAX_LISTING_IMAGES} photos.`,
  rate_limited: "Too many uploads right now. Please try again later.",
  listing_incomplete: "Add at least one photo and fill the required fields.",
  invalid_state: "This listing can no longer be changed.",
};

function errorMessage(code?: string) {
  return (
    (code && ERROR_MESSAGES[code]) ??
    "Something went wrong. Please try again."
  );
}

async function jsonFetch(path: string, init: RequestInit) {
  const token = getToken();
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      ...(init.body ? { "content-type": "application/json" } : {}),
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });
  const data = (await response.json().catch(() => ({}))) as Record<
    string,
    unknown
  >;
  return { response, data };
}

export function ListingEditor({ listingId }: { listingId: string }) {
  const router = useRouter();
  const [status, setStatus] = useState<"loading" | "ready" | "missing">(
    "loading",
  );
  const [listing, setListing] = useState<Listing | null>(null);
  const [form, setForm] = useState<ListingFieldsValue | null>(null);
  const [images, setImages] = useState<ListingImage[]>([]);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [busyImage, setBusyImage] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.replace(`/login?next=/account/listings/${listingId}/edit`);
      return;
    }

    fetch(`${API_URL}/listings/${listingId}`, {
      headers: { authorization: `Bearer ${token}` },
    })
      .then(async (response) => {
        if (response.status === 404) {
          setStatus("missing");
          return;
        }
        if (!response.ok) throw new Error("load_failed");
        const data = (await response.json()) as Listing;
        setListing(data);
        setImages(data.images);
        setForm({
          title: data.title,
          category: data.category,
          model: data.model,
          storage: data.storage ?? "",
          color: data.color ?? "",
          condition: data.condition,
          price: String(data.price),
          batteryHealth:
            data.batteryHealth === null ? "" : String(data.batteryHealth),
          description: data.description ?? "",
          area: data.area ?? "",
          activationLockFree: data.activationLockFree ?? true,
          hasBill: data.hasBill ?? false,
          hasWarranty: data.hasWarranty ?? false,
        });
        setStatus("ready");
      })
      .catch(() => {
        setError("Could not load this listing.");
        setStatus("missing");
      });
  }, [listingId, router]);

  function update<K extends keyof ListingFieldsValue>(
    key: K,
    value: ListingFieldsValue[K],
  ) {
    setForm((current) => (current ? { ...current, [key]: value } : current));
  }

  async function persist(): Promise<boolean> {
    if (!form) return false;

    const { response, data } = await jsonFetch(`/listings/${listingId}`, {
      method: "PATCH",
      body: JSON.stringify({
        ...form,
        price: Number(form.price),
        batteryHealth: form.batteryHealth.trim()
          ? Number(form.batteryHealth)
          : undefined,
        city: "Bangalore",
      }),
    });

    if (!response.ok) {
      setError(errorMessage(data.error as string | undefined));
      return false;
    }
    return true;
  }

  async function onSave() {
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      if (await persist()) setMessage("Saved.");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function onSubmit() {
    if (images.length === 0) {
      setError("Add at least one photo before submitting.");
      return;
    }

    setSaving(true);
    setError(null);
    setMessage(null);

    try {
      if (!(await persist())) return;

      const { response, data } = await jsonFetch(
        `/listings/${listingId}/submit`,
        { method: "POST", body: "{}" },
      );

      if (!response.ok) {
        setError(errorMessage(data.error as string | undefined));
        return;
      }

      router.push("/account/listings");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function onFiles(list: FileList | null) {
    if (!list || list.length === 0 || !listing) return;
    const incoming = Array.from(list);
    const accepted = ["image/jpeg", "image/png", "image/webp"];

    if (incoming.some((file) => !accepted.includes(file.type))) {
      setError("Use JPEG, PNG or WebP photos. HEIC is not supported yet.");
      return;
    }
    if (incoming.some((file) => file.size > MAX_IMAGE_BYTES)) {
      setError("Each photo must be 5 MB or smaller.");
      return;
    }

    const room = MAX_LISTING_IMAGES - images.length;
    if (room <= 0) {
      setError(`You can add up to ${MAX_LISTING_IMAGES} photos.`);
      return;
    }

    setUploading(true);
    setError(null);
    setMessage(null);

    try {
      for (const file of incoming.slice(0, room)) {
        const body = new FormData();
        body.append("file", file);

        const token = getToken();
        const response = await fetch(
          `${API_URL}/listings/${listingId}/images`,
          {
            method: "POST",
            headers: token ? { authorization: `Bearer ${token}` } : undefined,
            body,
          },
        );
        const data = (await response.json().catch(() => ({}))) as {
          image?: ListingImage;
          error?: string;
        };

        if (!response.ok || !data.image) {
          setError(errorMessage(data.error));
          break;
        }

        setImages((current) => [...current, data.image as ListingImage]);
      }
    } catch {
      setError("Network error while uploading. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  async function removeImage(imageId: string) {
    setBusyImage(imageId);
    setError(null);
    setMessage(null);

    try {
      const { response, data } = await jsonFetch(
        `/listings/${listingId}/images/${imageId}`,
        { method: "DELETE" },
      );
      if (!response.ok) {
        setError(errorMessage(data.error as string | undefined));
        return;
      }
      setImages((current) => current.filter((image) => image.id !== imageId));
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusyImage(null);
    }
  }

  async function reorder(next: ListingImage[]) {
    const previous = images;
    setImages(next);
    setError(null);
    setMessage(null);

    try {
      const { response, data } = await jsonFetch(
        `/listings/${listingId}/images/order`,
        {
          method: "PATCH",
          body: JSON.stringify({ imageIds: next.map((image) => image.id) }),
        },
      );
      if (!response.ok) {
        setImages(previous);
        setError(errorMessage(data.error as string | undefined));
      }
    } catch {
      setImages(previous);
      setError("Network error. Please try again.");
    }
  }

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    const next = [...images];
    [next[index], next[target]] = [next[target], next[index]];
    void reorder(next);
  }

  function makeCover(index: number) {
    if (index === 0) return;
    const next = [images[index], ...images.filter((_, i) => i !== index)];
    void reorder(next);
  }

  if (status === "loading") {
    return (
      <div className="flex items-center gap-2 text-[14px] text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading listing…
      </div>
    );
  }

  if (status === "missing" || !listing || !form) {
    return (
      <div className="rounded-[24px] bg-surface p-8 text-center">
        <p className="font-medium">Listing not found</p>
        <p className="mt-1 text-[14px] text-muted-foreground">
          {error ?? "You may not have access to this listing."}
        </p>
        <Button asChild variant="outline" className="mt-4">
          <Link href="/account/listings">Back to my listings</Link>
        </Button>
      </div>
    );
  }

  if (!EDITABLE.includes(listing.status)) {
    return (
      <div className="rounded-[24px] bg-surface p-8 text-center">
        <p className="font-medium">This listing can’t be edited</p>
        <p className="mt-1 text-[14px] text-muted-foreground">
          Sold and removed listings are locked.
        </p>
        <Button asChild variant="outline" className="mt-4">
          <Link href="/account/listings">Back to my listings</Link>
        </Button>
      </div>
    );
  }

  const canSubmit = listing.status === "draft" || listing.status === "rejected";
  const submitLabel =
    listing.status === "rejected" ? "Save & resubmit" : "Submit for review";

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button asChild variant="ghost" size="sm">
          <Link href="/account/listings">
            <ArrowLeft className="h-4 w-4" />
            My listings
          </Link>
        </Button>
        <ListingStatusBadge status={listing.status} />
      </div>

      <header>
        <h1 className="h1-type">Edit listing</h1>
        <p className="text-[14px] text-muted-foreground">
          {listing.status === "active"
            ? "Changes to this live listing appear immediately."
            : listing.status === "pending_review"
              ? "Changes are re-checked before the listing goes live."
              : "Update the details and photos, then submit for review."}
        </p>
      </header>

      {listing.status === "rejected" && listing.rejectionReason && (
        <p className="rounded-lg bg-danger-soft px-4 py-3 text-sm text-danger">
          Rejected: {listing.rejectionReason}. Update the listing and photos,
          then resubmit.
        </p>
      )}

      <section className="space-y-3 rounded-[18px] bg-surface p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-[17px] font-semibold">Photos</h2>
          <span className="text-xs text-muted-foreground">
            {images.length}/{MAX_LISTING_IMAGES}
          </span>
        </div>
        <p className="text-xs text-muted-foreground">
          The first photo is the cover. JPEG, PNG or WebP up to 5 MB each.
        </p>

        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {images.map((image, index) => (
            <div
              key={image.id}
              className="group relative aspect-square overflow-hidden rounded-lg border border-border bg-surface"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image.thumbUrl}
                alt={`Listing photo ${index + 1}`}
                className="h-full w-full object-cover"
              />
              {index === 0 ? (
                <span className="absolute left-1 top-1 rounded bg-background/90 px-1.5 py-0.5 text-[10px] font-medium">
                  Cover
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => makeCover(index)}
                  aria-label="Make cover photo"
                  className="absolute left-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-background/90 text-muted-foreground shadow-sm hover:text-brand"
                >
                  <Star className="h-3.5 w-3.5" />
                </button>
              )}

              <div className="absolute inset-x-1 bottom-1 flex items-center justify-between">
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => move(index, -1)}
                    disabled={index === 0}
                    aria-label="Move photo earlier"
                    className="flex h-6 w-6 items-center justify-center rounded-full bg-background/90 text-muted-foreground shadow-sm hover:text-foreground disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(index, 1)}
                    disabled={index === images.length - 1}
                    aria-label="Move photo later"
                    className="flex h-6 w-6 items-center justify-center rounded-full bg-background/90 text-muted-foreground shadow-sm hover:text-foreground disabled:opacity-40"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => removeImage(image.id)}
                  disabled={busyImage === image.id}
                  aria-label={`Remove photo ${index + 1}`}
                  className="flex h-6 w-6 items-center justify-center rounded-full bg-background/90 text-muted-foreground shadow-sm hover:text-danger disabled:opacity-50"
                >
                  {busyImage === image.id ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <X className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>
          ))}

          {images.length < MAX_LISTING_IMAGES && (
            <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-border text-xs text-muted-foreground transition-colors hover:border-brand hover:text-foreground">
              {uploading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <ImagePlus className="h-5 w-5" />
              )}
              {uploading ? "Uploading…" : "Add"}
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                disabled={uploading || saving}
                onChange={(event) => {
                  void onFiles(event.target.files);
                  event.target.value = "";
                }}
              />
            </label>
          )}
        </div>
      </section>

      <ListingFields value={form} onChange={update} />

      {error && (
        <p className="rounded-lg bg-danger-soft px-4 py-3 text-sm text-danger">
          {error}
        </p>
      )}
      {message && (
        <p className="rounded-lg bg-success-soft px-4 py-3 text-sm text-success">
          {message}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <Button
          onClick={onSave}
          disabled={saving || uploading}
          variant={canSubmit ? "outline" : "default"}
        >
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          Save changes
        </Button>
        {canSubmit && (
          <Button
            onClick={onSubmit}
            disabled={saving || uploading || images.length === 0}
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {submitLabel}
          </Button>
        )}
        <Button asChild variant="ghost" disabled={saving}>
          <Link href="/account/listings">Cancel</Link>
        </Button>
      </div>
      {canSubmit && images.length === 0 && (
        <p className="text-xs text-muted-foreground">
          Add at least one photo to submit for review.
        </p>
      )}
    </div>
  );
}
