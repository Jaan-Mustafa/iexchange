"use client";

import { useState } from "react";
import { Loader2, MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8787";

export function ContactActions({
  listingId,
  phone,
  title,
  price,
}: {
  listingId: string;
  phone: string | null;
  title: string;
  price: number;
}) {
  const [pending, setPending] = useState<"whatsapp" | "call" | null>(null);

  async function track(channel: "whatsapp" | "call") {
    try {
      await fetch(`${API_URL}/listings/${listingId}/contact`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ channel }),
        keepalive: true,
      });
    } catch {
      // Analytics failures must never block contact.
    }
  }

  async function onWhatsApp() {
    if (!phone) return;
    setPending("whatsapp");
    await track("whatsapp");
    const message = `Hi, I'm interested in your ${title} listed at ${formatPrice(
      price,
    )} on IExchange.`;
    const digits = phone.replace(/\D/g, "");
    window.open(
      `https://wa.me/${digits}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer",
    );
    setPending(null);
  }

  async function onCall() {
    if (!phone) return;
    setPending("call");
    await track("call");
    window.location.href = `tel:${phone}`;
    setPending(null);
  }

  return (
    <div className="grid gap-2">
      <Button onClick={onWhatsApp} disabled={!phone || pending !== null}>
        {pending === "whatsapp" ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <MessageCircle className="h-4 w-4" />
        )}
        Chat with seller
      </Button>
      <Button
        variant="outline"
        onClick={onCall}
        disabled={!phone || pending !== null}
      >
        {pending === "call" ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Phone className="h-4 w-4" />
        )}
        Call seller
      </Button>
      {!phone && (
        <p className="text-xs text-muted-foreground">
          Seller contact details are unavailable for this listing.
        </p>
      )}
    </div>
  );
}
