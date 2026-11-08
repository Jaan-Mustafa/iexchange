"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { API_URL, fetchMe, getToken, type AuthUser } from "@/lib/auth";
import { cn, formatPrice, timeAgo } from "@/lib/utils";
import type {
  ChatMessage,
  ConversationSummary,
} from "@/lib/types";

type UiMessage = ChatMessage & {
  pending?: boolean;
  failed?: boolean;
};

type MessagesResponse = {
  items: ChatMessage[];
  hasMore: boolean;
  nextCursor: string | null;
  previousCursor: string | null;
};

export function ChatThread({ conversationId }: { conversationId: string }) {
  const router = useRouter();
  const [me, setMe] = useState<AuthUser | null>(null);
  const [conversation, setConversation] = useState<ConversationSummary | null>(
    null,
  );
  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [hasOlder, setHasOlder] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const oldestCursor = useRef<string | null>(null);
  const lastCursor = useRef<string | null>(null);
  const messagesRef = useRef<HTMLDivElement | null>(null);
  const polling = useRef(false);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = "auto") => {
    const element = messagesRef.current;
    if (!element) return;
    element.scrollTo({ top: element.scrollHeight, behavior });
  }, []);

  const markRead = useCallback(async () => {
    const token = getToken();
    if (!token) return;
    try {
      await fetch(`${API_URL}/conversations/${conversationId}/read`, {
        method: "POST",
        headers: { authorization: `Bearer ${token}` },
      });
    } catch {
      // Read markers are best-effort.
    }
  }, [conversationId]);

  useEffect(() => {
    if (!getToken()) {
      router.replace(`/login?next=/inbox/${conversationId}`);
      return;
    }

    let active = true;
    const token = getToken();
    if (!token) return;

    (async () => {
      try {
        const [user, conversationResponse, messagesResponse] =
          await Promise.all([
            fetchMe(),
            fetch(`${API_URL}/conversations/${conversationId}`, {
              headers: { authorization: `Bearer ${token}` },
            }),
            fetch(
              `${API_URL}/conversations/${conversationId}/messages?limit=50`,
              { headers: { authorization: `Bearer ${token}` } },
            ),
          ]);

        if (!active) return;
        if (!user) {
          router.replace(`/login?next=/inbox/${conversationId}`);
          return;
        }

        if (conversationResponse.status === 404) {
          setError("This conversation does not exist or you do not have access.");
          setLoading(false);
          return;
        }

        if (!conversationResponse.ok || !messagesResponse.ok) {
          setError("Could not load this conversation.");
          setLoading(false);
          return;
        }

        const conversationData =
          (await conversationResponse.json()) as ConversationSummary;
        const messagesData =
          (await messagesResponse.json()) as MessagesResponse;

        setMe(user);
        setConversation(conversationData);
        setMessages(messagesData.items);
        setHasOlder(messagesData.hasMore);
        oldestCursor.current = messagesData.previousCursor;
        lastCursor.current = messagesData.nextCursor;
        setLoading(false);
        void markRead();
        window.setTimeout(() => scrollToBottom("auto"), 50);
      } catch {
        if (active) {
          setError("Network error. Please try again.");
          setLoading(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [conversationId, markRead, router, scrollToBottom]);

  const poll = useCallback(async () => {
    if (polling.current || document.hidden) return;
    const token = getToken();
    if (!token || !me) return;
    polling.current = true;

    try {
      const query = lastCursor.current
        ? `?after=${encodeURIComponent(lastCursor.current)}&limit=100`
        : "?limit=100";
      const response = await fetch(
        `${API_URL}/conversations/${conversationId}/messages${query}`,
        { headers: { authorization: `Bearer ${token}` } },
      );
      if (!response.ok) return;
      const data = (await response.json()) as MessagesResponse;
      if (data.nextCursor) lastCursor.current = data.nextCursor;

      if (data.items.length > 0) {
        setMessages((current) => {
          const ids = new Set(current.map((message) => message.id));
          const clientIds = new Set(
            current.map((message) => message.clientId),
          );
          const additions = data.items.filter(
            (message) =>
              !ids.has(message.id) && !clientIds.has(message.clientId),
          );
          return additions.length > 0
            ? [...current, ...additions]
            : current;
        });
        void markRead();
        window.setTimeout(() => scrollToBottom("smooth"), 50);
      }
    } catch {
      // The next interval retries.
    } finally {
      polling.current = false;
    }
  }, [conversationId, markRead, me, scrollToBottom]);

  useEffect(() => {
    if (!me) return;
    const timer = window.setInterval(() => {
      void poll();
    }, 5_000);
    const onVisibility = () => {
      if (!document.hidden) void poll();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [me, poll]);

  async function sendMessage(
    body: string,
    clientId: string,
    existing?: UiMessage,
  ) {
    if (!me || !body.trim()) return;
    const token = getToken();
    if (!token) return;

    setError(null);
    setSending(true);

    if (existing) {
      setMessages((current) =>
        current.map((message) =>
          message.clientId === clientId
            ? { ...message, failed: false, pending: true }
            : message,
        ),
      );
    } else {
      setMessages((current) => [
        ...current,
        {
          id: `local-${clientId}`,
          body,
          senderId: me.id,
          clientId,
          createdAt: Math.floor(Date.now() / 1000),
          pending: true,
        },
      ]);
    }

    try {
      const response = await fetch(
        `${API_URL}/conversations/${conversationId}/messages`,
        {
          method: "POST",
          headers: {
            "content-type": "application/json",
            authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ body, clientId }),
        },
      );
      const data = (await response.json().catch(() => ({}))) as {
        id?: string;
        body?: string;
        senderId?: string;
        clientId?: string;
        createdAt?: number | null;
        cursor?: string | null;
        error?: string;
      };

      if (!response.ok || !data.id) {
        setMessages((current) =>
          current.map((message) =>
            message.clientId === clientId
              ? { ...message, pending: false, failed: true }
              : message,
          ),
        );
        setError(
          data.error === "rate_limited"
            ? "You're sending messages too quickly. Try again shortly."
            : "Could not send the message. Tap it to retry.",
        );
        return;
      }

      if (data.cursor) lastCursor.current = data.cursor;
      setMessages((current) =>
        current.map((message) =>
          message.clientId === clientId
            ? {
                id: data.id as string,
                body: data.body as string,
                senderId: data.senderId as string,
                clientId: data.clientId as string,
                createdAt: data.createdAt ?? null,
                pending: false,
              }
            : message,
        ),
      );
      window.setTimeout(() => scrollToBottom("smooth"), 30);
    } catch {
      setMessages((current) =>
        current.map((message) =>
          message.clientId === clientId
            ? { ...message, pending: false, failed: true }
            : message,
        ),
      );
      setError("Network error. Tap the message to retry.");
    } finally {
      setSending(false);
    }
  }

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const body = draft.trim();
    if (!body || sending) return;
    setDraft("");
    void sendMessage(body, crypto.randomUUID());
  }

  async function loadOlder() {
    if (!oldestCursor.current || loadingOlder) return;
    const token = getToken();
    if (!token) return;
    setLoadingOlder(true);
    try {
      const response = await fetch(
        `${API_URL}/conversations/${conversationId}/messages?before=${encodeURIComponent(oldestCursor.current)}&limit=50`,
        { headers: { authorization: `Bearer ${token}` } },
      );
      if (!response.ok) return;
      const data = (await response.json()) as MessagesResponse;
      const element = messagesRef.current;
      const previousHeight = element?.scrollHeight ?? 0;
      const previousTop = element?.scrollTop ?? 0;
      setMessages((current) => [...data.items, ...current]);
      setHasOlder(data.hasMore);
      oldestCursor.current = data.previousCursor;
      window.requestAnimationFrame(() => {
        if (!element) return;
        element.scrollTop = previousTop + (element.scrollHeight - previousHeight);
      });
    } catch {
      setError("Could not load older messages.");
    } finally {
      setLoadingOlder(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading conversation…
      </div>
    );
  }

  if (!conversation) {
    return (
      <div className="rounded-[24px] bg-surface p-8 text-center">
        <p className="font-medium">Conversation unavailable</p>
        <p className="mt-1 text-[14px] text-muted-foreground">
          {error ?? "You may not have access to this conversation."}
        </p>
        <Button asChild variant="outline" className="mt-4">
          <Link href="/inbox">Back to inbox</Link>
        </Button>
      </div>
    );
  }

  const listing = conversation.listing;
  const listingAvailable =
    listing && listing.status !== "removed" && listing.status !== "expired";

  return (
    <div className="mx-auto flex h-[calc(100dvh-170px)] min-h-[520px] w-full max-w-[720px] flex-col">
      <header className="flex shrink-0 items-center gap-3 border-b border-border/70 pb-4">
        <Button asChild variant="ghost" size="icon" className="h-9 w-9">
          <Link href="/inbox" aria-label="Back to inbox">
            <ChevronLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-medium">
            {conversation.other?.name ?? "IExchange user"}
          </p>
          <p className="truncate text-[12px] text-muted-foreground">
            {listingAvailable ? (
              <Link
                href={`/listings/${listing.id}`}
                className="hover:text-foreground"
              >
                {listing.title}
              </Link>
            ) : (
              "Listing removed"
            )}
          </p>
        </div>
        {listingAvailable && (
          <p className="tnum shrink-0 text-[15px] font-semibold">
            {formatPrice(listing.price)}
          </p>
        )}
      </header>

      <div
        ref={messagesRef}
        className="flex flex-1 flex-col gap-2 overflow-y-auto py-5"
      >
        {hasOlder && (
          <button
            type="button"
            onClick={loadOlder}
            disabled={loadingOlder}
            className="mx-auto inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1.5 text-[12px] text-muted-foreground hover:text-foreground disabled:opacity-60"
          >
            {loadingOlder && <Loader2 className="h-3 w-3 animate-spin" />}
            Load older messages
          </button>
        )}

        {messages.length === 0 && (
          <p className="py-10 text-center text-[14px] text-muted-foreground">
            No messages yet. Say hello to start the conversation.
          </p>
        )}

        {messages.map((message) => {
          const mine = message.senderId === me?.id;
          return (
            <div
              key={message.clientId}
              className={cn("flex", mine ? "justify-end" : "justify-start")}
            >
              <div
                className={cn(
                  "max-w-[82%] rounded-[18px] px-3.5 py-2 text-[14px] leading-relaxed",
                  mine
                    ? "bg-foreground text-white"
                    : "bg-surface text-foreground",
                  message.pending && "opacity-60",
                  message.failed && "ring-1 ring-danger",
                )}
              >
                <p className="whitespace-pre-wrap break-words">{message.body}</p>
                <p
                  className={cn(
                    "mt-1 text-[10px]",
                    mine ? "text-white/55" : "text-muted-foreground",
                  )}
                >
                  {message.failed ? (
                    <button
                      type="button"
                      onClick={() =>
                        void sendMessage(message.body, message.clientId, message)
                      }
                      className="font-medium text-danger underline"
                    >
                      Not sent · Retry
                    </button>
                  ) : message.pending ? (
                    "Sending…"
                  ) : (
                    new Date((message.createdAt ?? 0) * 1000).toLocaleTimeString(
                      [],
                      { hour: "2-digit", minute: "2-digit" },
                    )
                  )}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {error && (
        <p className="mb-2 rounded-lg bg-danger-soft px-3 py-2 text-[13px] text-danger">
          {error}
        </p>
      )}

      <form
        onSubmit={onSubmit}
        className="flex shrink-0 items-end gap-2 border-t border-border/70 bg-background py-3"
      >
        <textarea
          value={draft}
          onChange={(event) => setDraft(event.target.value.slice(0, 2000))}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              onSubmit(event);
            }
          }}
          rows={1}
          maxLength={2000}
          placeholder="Write a message…"
          className="max-h-32 min-h-11 flex-1 resize-none rounded-[18px] border border-border bg-surface px-4 py-3 text-[14px] outline-none focus:border-foreground"
        />
        <Button
          type="submit"
          size="icon"
          disabled={!draft.trim() || sending}
          aria-label="Send message"
        >
          {sending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
        </Button>
      </form>
    </div>
  );
}
