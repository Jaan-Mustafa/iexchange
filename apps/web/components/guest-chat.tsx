"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { API_URL, ensureGuestToken, getGuestToken } from "@/lib/auth";
import { cn, formatPrice, timeAgo } from "@/lib/utils";

type GuestMessage = {
  id: string;
  body: string;
  senderId: string | null;
  senderRole: "buyer" | "seller";
  clientId: string;
  createdAt: number | null;
};

type GuestThread = {
  id: string;
  listing: {
    id: string;
    title: string;
    price: number;
    status: string;
  } | null;
  messages: GuestMessage[];
};

function newClientId(): string {
  return crypto.randomUUID();
}

export function GuestChat({ conversationId }: { conversationId: string }) {
  const [thread, setThread] = useState<GuestThread | null>(null);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const pollRef = useRef(false);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = "auto") => {
    const element = scrollRef.current;
    if (!element) return;
    element.scrollTo({ top: element.scrollHeight, behavior });
  }, []);

  const load = useCallback(async () => {
    const guestToken = getGuestToken();
    if (!guestToken) {
      setError("This conversation is no longer available on this device.");
      setLoading(false);
      return;
    }
    try {
      const response = await fetch(
        `${API_URL}/conversations/guest/${conversationId}`,
        { headers: { "x-guest-token": guestToken } },
      );
      if (!response.ok) {
        setError(
          response.status === 404
            ? "This conversation is no longer available on this device."
            : "Could not load the conversation. Please try again.",
        );
        return;
      }
      setThread((await response.json()) as GuestThread);
      setError(null);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [conversationId]);

  useEffect(() => {
    load().then(() => scrollToBottom());
  }, [load, scrollToBottom]);

  // Light polling so seller replies appear without an account/notifications.
  useEffect(() => {
    const interval = setInterval(async () => {
      if (pollRef.current) return;
      pollRef.current = true;
      try {
        const guestToken = getGuestToken();
        if (!guestToken) return;
        const response = await fetch(
          `${API_URL}/conversations/guest/${conversationId}`,
          { headers: { "x-guest-token": guestToken } },
        );
        if (response.ok) {
          setThread((await response.json()) as GuestThread);
        }
      } catch {
        // ignore polling failures
      } finally {
        pollRef.current = false;
      }
    }, 4000);
    return () => clearInterval(interval);
  }, [conversationId]);

  useEffect(() => {
    scrollToBottom("smooth");
  }, [thread?.messages.length, scrollToBottom]);

  async function send() {
    const body = draft.trim();
    if (!body || sending) return;

    const clientId = newClientId();
    const optimistic: GuestMessage = {
      id: `pending-${clientId}`,
      body,
      senderId: null,
      senderRole: "buyer",
      clientId,
      createdAt: Math.floor(Date.now() / 1000),
    };
    setThread((current) =>
      current
        ? { ...current, messages: [...current.messages, optimistic] }
        : current,
    );
    setDraft("");
    setSending(true);
    setError(null);

    try {
      const guestToken = getGuestToken();
      const response = await fetch(
        `${API_URL}/conversations/guest/${conversationId}/messages`,
        {
          method: "POST",
          headers: {
            "content-type": "application/json",
            ...(guestToken ? { "x-guest-token": guestToken } : {}),
          },
          body: JSON.stringify({ body, clientId }),
        },
      );
      const data = (await response.json().catch(() => ({}))) as GuestMessage & {
        error?: string;
      };
      if (!response.ok || !data.id) {
        setError(
          data.error === "rate_limited"
            ? "You're sending messages too fast. Please slow down."
            : "Could not send. Please try again.",
        );
        setThread((current) =>
          current
            ? {
                ...current,
                messages: current.messages.filter(
                  (message) => message.clientId !== clientId,
                ),
              }
            : current,
        );
        setDraft(body);
        return;
      }
      setThread((current) =>
        current
          ? {
              ...current,
              messages: current.messages.map((message) =>
                message.clientId === clientId
                  ? { ...optimistic, ...data, pending: false }
                  : message,
              ),
            }
          : current,
      );
    } catch {
      setError("Network error. Please try again.");
      setThread((current) =>
        current
          ? {
              ...current,
              messages: current.messages.filter(
                (message) => message.clientId !== clientId,
              ),
            }
          : current,
      );
      setDraft(body);
    } finally {
      setSending(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-2xl items-center justify-center">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!thread) {
    return (
      <div className="mx-auto max-w-2xl py-16 text-center">
        <p className="text-[15px] text-muted-foreground">
          {error ?? "This conversation is no longer available on this device."}
        </p>
        <Button asChild variant="outline" className="mt-4">
          <Link href="/listings">Browse listings</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-2xl flex-col">
      <div className="flex items-center gap-3 border-b border-border/70 pb-4">
        <Link
          href="/listings"
          aria-label="Back to listings"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-surface"
        >
          <ChevronLeft className="h-4 w-4" />
        </Link>
        <div className="min-w-0 flex-1">
          {thread.listing ? (
            <>
              <p className="truncate text-[14px] font-medium">
                {thread.listing.title}
              </p>
              <p className="text-[12px] text-muted-foreground">
                {formatPrice(thread.listing.price)} ·{" "}
                {timeAgo(
                  thread.messages.at(-1)?.createdAt ?? null,
                ) ?? ""}
              </p>
            </>
          ) : (
            <p className="text-[14px] font-medium">Conversation</p>
          )}
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex-1 space-y-3 overflow-y-auto py-6"
        style={{ maxHeight: "60vh" }}
      >
        {thread.messages.map((message) => {
          const mine = message.senderRole === "buyer";
          return (
            <div
              key={message.id}
              className={cn("flex", mine ? "justify-end" : "justify-start")}
            >
              <div
                className={cn(
                  "max-w-[78%] rounded-[16px] px-3.5 py-2 text-[14px] leading-relaxed",
                  mine
                    ? "bg-brand text-brand-foreground"
                    : "bg-surface text-foreground",
                )}
              >
                <p className="whitespace-pre-wrap">{message.body}</p>
                <p
                  className={cn(
                    "mt-1 text-right text-[10px]",
                    mine ? "text-white/60" : "text-muted-foreground",
                  )}
                >
                  {timeAgo(message.createdAt)}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {error ? (
        <p className="pb-2 text-center text-[12px] text-danger">{error}</p>
      ) : null}

      <div className="sticky bottom-0 flex items-center gap-2 border-t border-border/70 bg-background py-3">
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              void send();
            }
          }}
          placeholder="Message the seller…"
          maxLength={2000}
          className="h-10 min-w-0 flex-1 rounded-full bg-surface px-4 text-[14px] outline-none placeholder:text-muted-foreground focus:bg-surface-strong/70"
        />
        <Button
          size="sm"
          className="h-10 w-10 shrink-0 rounded-full p-0"
          onClick={() => void send()}
          disabled={sending || draft.trim().length === 0}
          aria-label="Send message"
        >
          {sending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
        </Button>
      </div>

      <p className="py-3 text-center text-[12px] text-muted-foreground">
        Want to keep this conversation?{" "}
        <Link
          href="/login"
          className="font-medium text-brand transition-colors hover:text-brand-hover"
        >
          Sign in
        </Link>{" "}
        on this device and it moves to your account automatically.
      </p>
    </div>
  );
}
