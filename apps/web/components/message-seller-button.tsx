"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { pushFunnelEvent } from "@/components/contact-actions";
import { API_URL, ensureGuestToken, fetchMe, getToken } from "@/lib/auth";

export function MessageSellerButton({
  listingId,
  sellerId,
  status,
}: {
  listingId: string;
  sellerId: string;
  status: string;
}) {
  const router = useRouter();
  const [owner, setOwner] = useState(false);
  const [hasToken, setHasToken] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = getToken();
    setHasToken(Boolean(token));
    if (token) {
      fetchMe().then((user) => setOwner(user?.id === sellerId));
    }
  }, [sellerId]);

  if (owner) return null;
  if (status !== "active" && status !== "sold") return null;

  async function startConversation() {
    const token = getToken();
    setPending(true);
    setError(null);

    try {
      const headers: Record<string, string> = {
        "content-type": "application/json",
      };
      if (token) {
        headers.authorization = `Bearer ${token}`;
      } else {
        headers["x-guest-token"] = ensureGuestToken();
      }

      const response = await fetch(
        token ? `${API_URL}/conversations` : `${API_URL}/conversations/guest`,
        {
          method: "POST",
          headers,
          body: JSON.stringify({ listingId }),
        },
      );
      const data = (await response.json().catch(() => ({}))) as {
        id?: string;
        error?: string;
      };

      if (!response.ok || !data.id) {
        setError(
          data.error === "cannot_message_self"
            ? "You can't message your own listing."
            : data.error === "listing_unavailable"
              ? "This listing is no longer available."
              : data.error === "rate_limited"
                ? "You're doing that too often. Please try again later."
                : "Could not start the conversation. Please try again.",
        );
        return;
      }

      pushFunnelEvent(
        "chat_start",
        token ? { listingId } : { listingId, guest: true },
      );
      router.push(token ? `/inbox/${data.id}` : `/chat/${data.id}`);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-2">
      <Button className="w-full" onClick={startConversation} disabled={pending}>
        {pending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <MessageCircle className="h-4 w-4" />
        )}
        Message seller
      </Button>
      {!hasToken ? (
        <p className="text-[12px] text-muted-foreground">
          No account needed — chat opens right away.
        </p>
      ) : null}
      {error && <p className="text-[12px] text-danger">{error}</p>}
    </div>
  );
}
