"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { API_URL, fetchMe, getToken } from "@/lib/auth";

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
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!getToken()) return;
    fetchMe().then((user) => setOwner(user?.id === sellerId));
  }, [sellerId]);

  if (owner) return null;
  if (status !== "active" && status !== "sold") return null;

  async function startConversation() {
    const token = getToken();
    if (!token) {
      router.push(`/login?next=/listings/${listingId}`);
      return;
    }

    setPending(true);
    setError(null);
    try {
      const response = await fetch(`${API_URL}/conversations`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ listingId }),
      });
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
              : "Could not start the conversation. Please try again.",
        );
        return;
      }

      router.push(`/inbox/${data.id}`);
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
      {error && <p className="text-[12px] text-danger">{error}</p>}
    </div>
  );
}
