"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, ImagePlus, Loader2, X } from "lucide-react";
import {
  CATEGORIES,
  CONDITIONS,
  MAX_IMAGE_BYTES,
  MAX_LISTING_IMAGES,
} from "@iexchange/shared";
import { Button } from "@/components/ui/button";
import { getToken } from "@/lib/auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8787";

const inputClass =
  "h-10 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-brand";

const INITIAL_FORM = {
  title: "",
  category: "iphones",
  model: "",
  storage: "",
  color: "",
  condition: "excellent",
  price: "",
  batteryHealth: "90",
  description: "",
  area: "",
  activationLockFree: true,
  hasBill: true,
  hasWarranty: false,
};

type Photo = { file: File; preview: string };
type Stage = "idle" | "creating" | "uploading" | "submitting";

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
    "Something went wrong while submitting. Please try again."
  );
}

export function PostForm() {
  const router = useRouter();
  const [token, setToken] = useState<string | null | undefined>(undefined);
  const [pending, setPending] = useState(false);
  const [stage, setStage] = useState<Stage>("idle");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [draftId, setDraftId] = useState<string | null>(null);
  const [uploadedCount, setUploadedCount] = useState(0);
  const [form, setForm] = useState(INITIAL_FORM);

  const photosRef = useRef<Photo[]>([]);
  photosRef.current = photos;

  useEffect(() => {
    setToken(getToken());
  }, []);

  useEffect(
    () => () => {
      for (const photo of photosRef.current) {
        URL.revokeObjectURL(photo.preview);
      }
    },
    [],
  );

  function update<K extends keyof typeof form>(
    key: K,
    value: (typeof form)[K],
  ) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function addPhotos(list: FileList | null) {
    if (!list || list.length === 0) return;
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

    const room = MAX_LISTING_IMAGES - photos.length;
    if (room <= 0) {
      setError(`You can add up to ${MAX_LISTING_IMAGES} photos.`);
      return;
    }

    const next = incoming.slice(0, room).map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));

    setPhotos((current) => [...current, ...next]);
    setError(null);
  }

  function removePhoto(index: number) {
    if (draftId) return;
    setPhotos((current) => {
      const photo = current[index];
      if (photo) URL.revokeObjectURL(photo.preview);
      return current.filter((_, position) => position !== index);
    });
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!token) return;

    if (photos.length === 0) {
      setError("Add at least one photo of the device.");
      return;
    }

    setPending(true);
    setError(null);

    let listingId = draftId;
    let uploaded = uploadedCount;

    try {
      if (!listingId) {
        setStage("creating");
        const response = await fetch(`${API_URL}/listings`, {
          method: "POST",
          headers: {
            "content-type": "application/json",
            authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            ...form,
            price: Number(form.price),
            batteryHealth: form.batteryHealth
              ? Number(form.batteryHealth)
              : undefined,
          }),
        });

        const data = (await response.json().catch(() => ({}))) as {
          id?: string;
          error?: string;
        };

        if (!response.ok || !data.id) {
          throw new Error(errorMessage(data.error));
        }

        listingId = data.id;
        setDraftId(listingId);
      }

      setStage("uploading");
      for (let index = uploaded; index < photos.length; index += 1) {
        const body = new FormData();
        body.append("file", photos[index].file);

        const response = await fetch(
          `${API_URL}/listings/${listingId}/images`,
          {
            method: "POST",
            headers: { authorization: `Bearer ${token}` },
            body,
          },
        );

        const data = (await response.json().catch(() => ({}))) as {
          error?: string;
        };

        if (!response.ok) {
          throw new Error(errorMessage(data.error));
        }

        uploaded = index + 1;
        setUploadedCount(uploaded);
      }

      setStage("submitting");
      const response = await fetch(
        `${API_URL}/listings/${listingId}/submit`,
        {
          method: "POST",
          headers: {
            "content-type": "application/json",
            authorization: `Bearer ${token}`,
          },
          body: "{}",
        },
      );

      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(errorMessage(data.error));
      }

      setSuccess(true);
      router.refresh();
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Could not submit the listing.",
      );
    } finally {
      setPending(false);
      setStage("idle");
    }
  }

  function startOver() {
    for (const photo of photos) URL.revokeObjectURL(photo.preview);
    setPhotos([]);
    setDraftId(null);
    setUploadedCount(0);
    setSuccess(false);
    setError(null);
    setForm(INITIAL_FORM);
  }

  if (token === undefined) {
    return (
      <div
        aria-hidden="true"
        className="h-48 animate-pulse rounded-card bg-surface"
      />
    );
  }

  if (token === null) {
    return (
      <div className="rounded-card border border-border p-8 text-center">
        <p className="text-base font-medium">Sign in to post a listing</p>
        <p className="mt-1 text-sm text-muted-foreground">
          You need an account to publish and manage your listings.
        </p>
        <Button asChild className="mt-5">
          <Link href="/login?next=/post">Sign in</Link>
        </Button>
      </div>
    );
  }

  if (success) {
    return (
      <div className="rounded-card border border-border p-8 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-success" />
        <h2 className="mt-3 text-lg font-semibold">
          Listing submitted for review
        </h2>
        <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
          We review new listings within 24 hours. It will appear in search once
          approved.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Button asChild>
            <Link href="/">Browse listings</Link>
          </Button>
          <Button variant="outline" onClick={startOver}>
            Post another
          </Button>
        </div>
      </div>
    );
  }

  const buttonLabel =
    stage === "creating"
      ? "Creating listing…"
      : stage === "uploading"
        ? `Uploading ${Math.min(uploadedCount, photos.length)}/${photos.length}…`
        : stage === "submitting"
          ? "Submitting for review…"
          : "Submit for review";

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <section className="space-y-3 rounded-card border border-border p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Photos</h2>
          <span className="text-xs text-muted-foreground">
            {photos.length}/{MAX_LISTING_IMAGES}
          </span>
        </div>
        <p className="text-xs text-muted-foreground">
          First photo is the cover. JPEG, PNG or WebP up to 5 MB each. Location
          data is removed automatically.
        </p>

        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {photos.map((photo, index) => (
            <div
              key={photo.preview}
              className="group relative aspect-square overflow-hidden rounded-lg border border-border bg-surface"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.preview}
                alt={`Selected photo ${index + 1}`}
                className="h-full w-full object-cover"
              />
              {index === 0 && (
                <span className="absolute left-1 top-1 rounded bg-background/90 px-1.5 py-0.5 text-[10px] font-medium">
                  Cover
                </span>
              )}
              <button
                type="button"
                onClick={() => removePhoto(index)}
                disabled={!!draftId}
                aria-label={`Remove photo ${index + 1}`}
                className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-background/90 text-muted-foreground shadow-sm hover:text-danger disabled:opacity-50"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}

          {photos.length < MAX_LISTING_IMAGES && (
            <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-border text-xs text-muted-foreground transition-colors hover:border-brand hover:text-foreground">
              <ImagePlus className="h-5 w-5" />
              Add
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                disabled={!!draftId || pending}
                onChange={(event) => {
                  addPhotos(event.target.files);
                  event.target.value = "";
                }}
              />
            </label>
          )}
        </div>

        {draftId && uploadedCount < photos.length && (
          <p className="text-xs text-muted-foreground">
            Upload paused after {uploadedCount} of {photos.length}. Submit again
            to resume.
          </p>
        )}
      </section>

      <section className="space-y-4 rounded-card border border-border p-4">
        <h2 className="text-sm font-semibold">Device details</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-sm">
            <span className="text-muted-foreground">Title</span>
            <input
              className={inputClass}
              value={form.title}
              onChange={(e) => update("title", e.target.value)}
              placeholder="iPhone 14 Pro 256GB Deep Purple"
              required
              minLength={5}
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="text-muted-foreground">Category</span>
            <select
              className={inputClass}
              value={form.category}
              onChange={(e) => update("category", e.target.value)}
            >
              {CATEGORIES.map((category) => (
                <option key={category.slug} value={category.slug}>
                  {category.label}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-sm">
            <span className="text-muted-foreground">Model</span>
            <input
              className={inputClass}
              value={form.model}
              onChange={(e) => update("model", e.target.value)}
              placeholder="iPhone 14 Pro"
              required
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="text-muted-foreground">Storage</span>
            <input
              className={inputClass}
              value={form.storage}
              onChange={(e) => update("storage", e.target.value)}
              placeholder="256GB"
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="text-muted-foreground">Colour</span>
            <input
              className={inputClass}
              value={form.color}
              onChange={(e) => update("color", e.target.value)}
              placeholder="Deep Purple"
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="text-muted-foreground">Condition</span>
            <select
              className={inputClass}
              value={form.condition}
              onChange={(e) => update("condition", e.target.value)}
            >
              {CONDITIONS.map((condition) => (
                <option key={condition.value} value={condition.value}>
                  {condition.label}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-sm">
            <span className="text-muted-foreground">Price (₹)</span>
            <input
              className={inputClass}
              type="number"
              value={form.price}
              onChange={(e) => update("price", e.target.value)}
              placeholder="45000"
              required
              min={1}
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="text-muted-foreground">Battery health (%)</span>
            <input
              className={inputClass}
              type="number"
              value={form.batteryHealth}
              onChange={(e) => update("batteryHealth", e.target.value)}
              min={0}
              max={100}
            />
          </label>
        </div>

        <label className="block space-y-1 text-sm">
          <span className="text-muted-foreground">Description</span>
          <textarea
            className="min-h-24 w-full rounded-lg border border-border bg-background p-3 text-sm outline-none focus:border-brand"
            value={form.description}
            onChange={(e) => update("description", e.target.value)}
            placeholder="Condition details, accessories included, reason for selling…"
          />
        </label>
      </section>

      <section className="space-y-4 rounded-card border border-border p-4">
        <h2 className="text-sm font-semibold">Location & trust</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-sm">
            <span className="text-muted-foreground">Area</span>
            <input
              className={inputClass}
              value={form.area}
              onChange={(e) => update("area", e.target.value)}
              placeholder="Koramangala"
            />
          </label>
          <div className="flex flex-col justify-end gap-2 text-sm">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.activationLockFree}
                onChange={(e) =>
                  update("activationLockFree", e.target.checked)
                }
              />
              Activation Lock is OFF
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.hasBill}
                onChange={(e) => update("hasBill", e.target.checked)}
              />
              Original bill available
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.hasWarranty}
                onChange={(e) => update("hasWarranty", e.target.checked)}
              />
              Under warranty
            </label>
          </div>
        </div>
      </section>

      <div className="rounded-lg bg-warning-soft px-4 py-3 text-xs text-warning">
        New listings are reviewed by a human before appearing in search. You
        can resubmit with changes if a listing is rejected.
      </div>

      {error && (
        <p className="rounded-lg bg-danger-soft px-4 py-3 text-sm text-danger">
          {error}
        </p>
      )}

      <Button type="submit" size="lg" disabled={pending}>
        {pending && <Loader2 className="h-4 w-4 animate-spin" />}
        {buttonLabel}
      </Button>
    </form>
  );
}
