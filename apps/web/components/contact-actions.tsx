"use client";

import { useEffect, useState } from "react";
import { Loader2, MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { clearToken, ensureGuestToken, getToken } from "@/lib/auth";
import { formatPrice } from "@/lib/utils";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8787";

// Lightweight funnel events for GTM (dataLayer), per the GTM events PRD.
export function pushFunnelEvent(
  event: string,
  data: Record<string, unknown> = {},
) {
  if (typeof window === "undefined") return;
  const dataLayer = (
    window as unknown as { dataLayer?: Record<string, unknown>[] }
  ).dataLayer;
  dataLayer?.push({ event, ...data });
}

const ERROR_MESSAGES: Record<string, string> = {
  sign_in_required: "Sign in to contact the seller.",
  contact_unavailable: "The seller has not shared contact details.",
  contact_limit_reached:
    "You've reached today's limit for viewing contact details. Try again tomorrow.",
  listing_unavailable: "This listing is no longer available.",
  chat_only: "This seller only accepts messages — use Message seller.",
};

export function ContactActions({
  listingId,
  phoneVisible,
  phoneMasked,
  title,
  price,
  disabledReason,
}: {
  listingId: string;
  phoneVisible: boolean;
  phoneMasked: string | null;
  title: string;
  price: number;
  disabledReason?: string;
}) {
  const [token, setToken] = useState<string | null | undefined>(undefined);
  const [pending, setPending] = useState<"whatsapp" | "call" | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setToken(getToken());
  }, []);

  async function reveal(channel: "whatsapp" | "call"): Promise<string | null> {
    const current = getToken();
    const guestToken = current ? null : ensureGuestToken();
    if (!current && !guestToken) {
      setError(ERROR_MESSAGES.sign_in_required);
      return null;
    }

    setPending(channel);
    setError(null);

    try {
      const response = await fetch(
        `${API_URL}/listings/${listingId}/contact`,
        {
          method: "POST",
          headers: {
            "content-type": "application/json",
            ...(current
              ? { authorization: `Bearer ${current}` }
              : guestToken
                ? { "x-guest-token": guestToken }
                : {}),
          },
          body: JSON.stringify({ channel }),
        },
      );

      const data = (await response.json().catch(() => ({}))) as {
        phone?: string;
        error?: string;
      };

      if (!response.ok || !data.phone) {
        if (response.status === 401) clearToken();
        setError(
          (data.error && ERROR_MESSAGES[data.error]) ??
            "Could not get the contact number. Please try again.",
        );
        return null;
      }

      pushFunnelEvent("contact_reveal", { channel, listingId });
      return data.phone;
    } catch {
      setError("Network error. Please try again.");
      return null;
    } finally {
      setPending(null);
    }
  }

  async function onWhatsApp() {
    const popup = window.open("about:blank", "_blank");
    const phone = await reveal("whatsapp");
    if (!phone) {
      popup?.close();
      return;
    }

    const message = `Hi, I'm interested in your ${title} listed at ${formatPrice(
      price,
    )} on IExchange.`;
    const url = `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;

    if (popup) {
      popup.location.href = url;
    } else {
      window.location.href = url;
    }
  }

  async function onCall() {
    const phone = await reveal("call");
    if (phone) window.location.href = `tel:${phone}`;
  }

  if (disabledReason) {
    return (
      <div className="grid gap-2">
        <Button variant="secondary" disabled>
          <MessageCircle className="h-4 w-4" />
          WhatsApp
        </Button>
        <Button variant="outline" disabled>
          <Phone className="h-4 w-4" />
          Call seller
        </Button>
        <p className="text-[12px] text-muted-foreground">{disabledReason}</p>
      </div>
    );
  }

  if (!phoneVisible) {
    return (
      <div className="grid gap-2">
        <Button variant="secondary" disabled>
          <MessageCircle className="h-4 w-4" />
          WhatsApp
        </Button>
        <Button variant="outline" disabled>
          <Phone className="h-4 w-4" />
          Call seller
        </Button>
        <p className="text-[12px] text-muted-foreground">
          The seller has not shared a phone number. Use Message seller above.
        </p>
      </div>
    );
  }

  if (token === undefined) {
    return (
      <div aria-hidden="true" className="h-20 animate-pulse rounded-lg bg-surface" />
    );
  }

  if (!token) {
    return (
      <div className="grid gap-2">
        <div className="flex items-center justify-center gap-2 rounded-lg bg-surface px-3 py-2 text-sm text-muted-foreground">
          <Phone className="h-4 w-4" />
          {phoneMasked ?? "Hidden"}
        </div>
        <Button onClick={onWhatsApp} disabled={pending !== null}>
          {pending === "whatsapp" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <MessageCircle className="h-4 w-4" />
          )}
          WhatsApp seller
        </Button>
        <Button variant="outline" onClick={onCall} disabled={pending !== null}>
          {pending === "call" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Phone className="h-4 w-4" />
          )}
          Call seller
        </Button>
        {error && <p className="text-xs text-danger">{error}</p>}
        <p className="text-[12px] text-muted-foreground">
          No account needed — the full number is revealed when you tap Chat or
          Call.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-2">
      <Button onClick={onWhatsApp} disabled={pending !== null}>
        {pending === "whatsapp" ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <MessageCircle className="h-4 w-4" />
        )}
        WhatsApp
      </Button>
      <Button variant="outline" onClick={onCall} disabled={pending !== null}>
        {pending === "call" ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Phone className="h-4 w-4" />
        )}
        Call seller
      </Button>
      {error && <p className="text-xs text-danger">{error}</p>}
      {!error && (
        <p className="text-[12px] text-muted-foreground">
          The full number is revealed when you tap Chat or Call.
        </p>
      )}
    </div>
  );
}
