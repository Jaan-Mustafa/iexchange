"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { API_URL, fetchMe, getToken } from "@/lib/auth";

const inputClass =
  "h-11 w-full rounded-xl border border-border bg-background px-3.5 text-[15px] outline-none transition-colors focus:border-brand";

export function AccountSettings() {
  const router = useRouter();
  const [state, setState] = useState<"loading" | "ready">("loading");
  const [email, setEmail] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", phone: "", showPhone: false });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!getToken()) {
      router.replace("/login?next=/account");
      return;
    }

    fetchMe()
      .then((user) => {
        if (!user) {
          router.replace("/login?next=/account");
          return;
        }
        setEmail(user.email);
        setForm({
          name: user.name ?? "",
          phone: user.phone ?? "",
          showPhone: user.showPhone,
        });
        setState("ready");
      })
      .catch(() => router.replace("/login?next=/account"));
  }, [router]);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const token = getToken();
    if (!token) {
      router.replace("/login?next=/account");
      return;
    }

    setSaving(true);
    setError(null);
    setMessage(null);

    try {
      const response = await fetch(`${API_URL}/auth/me`, {
        method: "PATCH",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: form.name,
          phone: form.phone.trim(),
          showPhone: form.showPhone,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        user?: { name: string | null; phone: string | null; showPhone: boolean };
        error?: string;
      };

      if (!response.ok) {
        setError(
          data.error === "phone_taken"
            ? "That phone number is already used by another account."
            : data.error === "invalid_body"
              ? "Check the phone format (e.g. +919800000001)."
              : "Could not save your details. Please try again.",
        );
        return;
      }

      if (data.user) {
        setForm({
          name: data.user.name ?? "",
          phone: data.user.phone ?? "",
          showPhone: data.user.showPhone,
        });
      }
      setMessage("Saved.");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  if (state === "loading") {
    return (
      <div className="flex items-center gap-2 text-[14px] text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading…
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="h2-type">Account settings</h1>
          <p className="text-[14px] text-muted-foreground">
            Signed in as {email ?? "your account"}.
          </p>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link href="/account/listings">My listings</Link>
        </Button>
      </header>

      <form onSubmit={onSubmit} className="space-y-4">
        <section className="space-y-4 rounded-[18px] bg-surface p-5 sm:p-6">
          <label className="block space-y-1 text-sm">
            <span className="text-muted-foreground">Name</span>
            <input
              className={inputClass}
              value={form.name}
              onChange={(event) =>
                setForm((current) => ({ ...current, name: event.target.value }))
              }
              placeholder="Your name"
              minLength={2}
              maxLength={80}
            />
          </label>

          <label className="block space-y-1 text-sm">
            <span className="text-muted-foreground">Phone number</span>
            <input
              className={inputClass}
              value={form.phone}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  phone: event.target.value,
                }))
              }
              placeholder="+919800000001"
              inputMode="tel"
            />
            <span className="block text-xs text-muted-foreground">
              International format with country code. Leave blank to remove it.
            </span>
          </label>

          <label className="flex items-start gap-2 rounded-[14px] bg-background p-4 text-[14px]">
            <input
              type="checkbox"
              className="mt-0.5"
              checked={form.showPhone}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  showPhone: event.target.checked,
                }))
              }
            />
            <span>
              <span className="font-medium">
                Show my phone number on my listings
              </span>
              <span className="mt-1 block text-xs text-muted-foreground">
                Off by default. When on, visitors see a masked number and
                signed-in buyers can reveal the full number (limited per day).
                When off, buyers cannot contact you by phone.
              </span>
            </span>
          </label>
        </section>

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

        <Button type="submit" disabled={saving}>
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          Save changes
        </Button>
      </form>
    </div>
  );
}
