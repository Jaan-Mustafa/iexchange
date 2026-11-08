"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, MessageCircle } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { API_URL, fetchMe, getToken } from "@/lib/auth";
import { timeAgo } from "@/lib/utils";
import type { ConversationSummary } from "@/lib/types";

export function InboxList() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [items, setItems] = useState<ConversationSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!getToken()) {
      router.replace("/login?next=/inbox");
      return;
    }
    fetchMe().then((user) => {
      if (!user) {
        router.replace("/login?next=/inbox");
        return;
      }
      setReady(true);
    });
  }, [router]);

  const load = useCallback(async () => {
    if (document.hidden) return;
    const token = getToken();
    if (!token) return;
    try {
      const response = await fetch(`${API_URL}/conversations`, {
        headers: { authorization: `Bearer ${token}` },
      });
      if (!response.ok) {
        if (response.status === 401) router.replace("/login?next=/inbox");
        else setError("Could not load your conversations.");
        return;
      }
      const data = (await response.json()) as { items: ConversationSummary[] };
      setItems(data.items);
      setError(null);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    if (!ready) return;
    void load();
    const timer = window.setInterval(load, 15_000);
    const onVisibility = () => {
      if (!document.hidden) void load();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [ready, load]);

  if (!ready || loading) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading conversations…
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {error && (
        <p className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
          {error}
        </p>
      )}

      {items.length === 0 ? (
        <EmptyState
          icon={MessageCircle}
          title="No conversations yet"
          description="Message a seller from any listing and the conversation will appear here."
        />
      ) : (
        <ul className="divide-y divide-border/70 rounded-[18px] bg-surface">
          {items.map((conversation) => (
            <li key={conversation.id}>
              <Link
                href={`/inbox/${conversation.id}`}
                className="flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-surface-strong/50"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-background text-[14px] font-semibold">
                  {(conversation.other?.name ?? "?").slice(0, 1).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="truncate text-[15px] font-medium">
                      {conversation.other?.name ?? "IExchange user"}
                    </p>
                    <span className="shrink-0 text-[11px] text-muted-foreground">
                      {timeAgo(conversation.lastMessageAt)}
                    </span>
                  </div>
                  <p className="truncate text-[13px] text-muted-foreground">
                    {conversation.listing
                      ? `${conversation.listing.title} · ₹${conversation.listing.price.toLocaleString("en-IN")}`
                      : "Listing removed"}
                  </p>
                  <p className="mt-0.5 truncate text-[13px] text-muted-foreground">
                    {conversation.lastMessagePreview ?? "No messages yet"}
                  </p>
                </div>
                {conversation.unread > 0 && (
                  <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-foreground px-1.5 text-[11px] font-semibold text-white">
                    {conversation.unread > 99 ? "99+" : conversation.unread}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
