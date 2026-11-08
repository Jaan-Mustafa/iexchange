"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { CATEGORIES, CONDITIONS } from "@iexchange/shared";
import { Button } from "@/components/ui/button";
import { getToken } from "@/lib/auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8787";

const inputClass =
  "h-10 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-brand";

export function PostForm() {
  const router = useRouter();
  const [token, setToken] = useState<string | null | undefined>(undefined);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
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
  });

  useEffect(() => {
    setToken(getToken());
  }, []);

  function update<K extends keyof typeof form>(
    key: K,
    value: (typeof form)[K],
  ) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!token) return;
    setPending(true);
    setError(null);

    try {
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
          imageKeys: [],
        }),
      });

      const data = (await response.json()) as {
        id?: string;
        error?: string;
      };

      if (!response.ok || !data.id) {
        setError(data.error ?? "Could not publish the listing.");
        return;
      }

      router.push(`/listings/${data.id}`);
    } catch {
      setError("Network error. Is the API running on :8787?");
    } finally {
      setPending(false);
    }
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

  return (
    <form onSubmit={onSubmit} className="space-y-6">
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
        New listings go to <strong>pending review</strong> before appearing in
        search. Photo upload and admin moderation are the next implementation
        steps.
      </div>

      {error && (
        <p className="rounded-lg bg-danger-soft px-4 py-3 text-sm text-danger">
          {error}
        </p>
      )}

      <Button type="submit" size="lg" disabled={pending}>
        {pending && <Loader2 className="h-4 w-4 animate-spin" />}
        Publish listing
      </Button>
    </form>
  );
}
