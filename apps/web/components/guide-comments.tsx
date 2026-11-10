"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MessageCircle, Reply } from "lucide-react";
import { API_URL, fetchMe, getToken, type AuthUser } from "@/lib/auth";
import { timeAgo } from "@/lib/utils";

type CommentAuthor = { name: string | null; role: string };

type Thread = {
  id: string;
  body: string;
  createdAt: number | null;
  author: CommentAuthor;
  replies: {
    id: string;
    body: string;
    createdAt: number | null;
    author: CommentAuthor;
  }[];
};

const maxLength = 2000;

export function GuideComments({ slug }: { slug: string }) {
  const [threads, setThreads] = useState<Thread[] | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [body, setBody] = useState("");
  const [replyTo, setReplyTo] = useState<{ id: string; body: string } | null>(
    null,
  );
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const composerRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    fetchMe()
      .then(setUser)
      .catch(() => setUser(null));
    fetch(`${API_URL}/guides/${slug}/comments`)
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { items: Thread[] } | null) =>
        setThreads(data?.items ?? []),
      )
      .catch(() => setThreads([]));
  }, [slug]);

  function focusReply(threadId: string) {
    setReplyTo({ id: threadId, body: "" });
    setTimeout(
      () => composerRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      }),
      50,
    );
  }

  async function submit(threadId: string | null) {
    const value =
      threadId === null ? body : (replyTo?.body ?? "");
    if (value.trim().length < 2) return;

    setPending(true);
    setError(null);

    try {
      const token = getToken();
      const response = await fetch(
        `${API_URL}/guides/${slug}/comments`,
        {
          method: "POST",
          headers: {
            "content-type": "application/json",
            ...(token ? { authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            body: value.trim() || "",
            parentId: threadId ?? undefined,
          }),
        },
      );

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        if (response.status === 401) {
          setError("Sign in to join the discussion.");
        } else if (response.status === 429) {
          setError("You are commenting too fast — wait a few seconds.");
        } else {
          setError(
            data?.error === "invalid_body"
              ? "Comment must be 2–2000 characters."
              : "Could not post right now. Try again.",
          );
        }
        return;
      }

      const data = await response.json();
      const authored = {
        name: user?.name ?? user?.email?.split("@")[0] ?? "You",
        role: user?.role ?? "buyer",
      };

      if (threadId === null) {
        setThreads((current) => [
          ...(current ?? []),
          {
            id: data.id,
            body: data.body,
            createdAt: data.createdAt,
            author: authored,
            replies: [],
          },
        ]);
        setBody("");
      } else {
        setThreads((current) =>
          (current ?? []).map((thread) =>
            thread.id === threadId
              ? {
                  ...thread,
                  replies: [
                    ...thread.replies,
                    { id: data.id, body: data.body, createdAt: data.createdAt, author: authored },
                  ],
                }
              : thread,
          ),
        );
        setReplyTo(null);
      }
    } catch {
      setError("Could not post right now. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section aria-label="Comments" className="grotesk mt-12">
      <h2 className="flex items-center gap-2 text-[19px] font-semibold tracking-[-0.01em]">
        <MessageCircle className="h-4 w-4" />
        Discussion
        {threads !== null && threads.length > 0 ? (
          <span className="dot-mono text-[12px] text-muted-foreground">
            ({threads.length})
          </span>
        ) : null}
      </h2>

      {threads === null ? null : (
        <>
          <div className="mt-5 rounded-[16px] border border-border/70 bg-surface p-4">
            {user ? (
              <>
                {replyTo ? (
                  <p className="dot-mono mb-2 flex items-center gap-1.5 text-[11px] uppercase tracking-wide text-muted-foreground">
                    <Reply className="h-3 w-3" />
                    Replying to thread
                    <button
                      type="button"
                      onClick={() => setReplyTo(null)}
                      className="ml-auto text-brand transition-colors hover:text-brand-hover"
                    >
                      cancel
                    </button>
                  </p>
                ) : null}
                <textarea
                  ref={composerRef}
                  value={replyTo ? replyTo.body : body}
                  onChange={(event) => {
                    const next = event.target.value.slice(0, maxLength);
                    if (replyTo) {
                      setReplyTo({ ...replyTo, body: next });
                    } else {
                      setBody(next);
                    }
                  }}
                  rows={3}
                  maxLength={maxLength}
                  placeholder={
                    replyTo
                      ? "Write a reply…"
                      : "Ask a question or share your buying experience…"
                  }
                  className="w-full resize-none rounded-[10px] border border-border/70 bg-background p-3 text-[14px] leading-relaxed outline-none transition-colors placeholder:text-muted-foreground focus:border-brand/50"
                />
                <div className="mt-2 flex items-center justify-between gap-3">
                  <p className="dot-mono text-[11px] text-muted-foreground">
                    {(replyTo ? replyTo.body : body).length}/{maxLength}
                  </p>
                  <button
                    type="button"
                    disabled={
                      pending ||
                      (replyTo ? replyTo.body : body).trim().length < 2
                    }
                    onClick={() => submit(replyTo ? replyTo.id : null)}
                    className="h-8 rounded-full bg-foreground px-4 text-[13px] font-medium text-white transition-colors hover:bg-foreground/90 disabled:opacity-40"
                  >
                    {pending ? "Posting…" : replyTo ? "Reply" : "Post comment"}
                  </button>
                </div>
              </>
            ) : (
              <p className="py-1 text-center text-[14px] text-muted-foreground">
                <Link
                  href="/login"
                  className="font-medium text-brand transition-colors hover:text-brand-hover"
                >
                  Sign in
                </Link>{" "}
                to join the discussion — it keeps sellers and spammers out.
              </p>
            )}
            {error ? (
              <p className="mt-2 text-center text-[13px] text-danger">
                {error}
              </p>
            ) : null}
          </div>

          {threads.length === 0 ? (
            <p className="mt-6 text-[14px] text-muted-foreground">
              Be the first to ask a question about this guide.
            </p>
          ) : (
            <ul className="mt-6 space-y-6">
              {threads.map((thread) => (
                <li
                  key={thread.id}
                  className="border-b border-border/50 pb-6 last:border-b-0"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-soft text-[12px] font-semibold">
                      {(thread.author.name ?? "?").slice(0, 1).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-medium">
                        {thread.author.name ?? "IExchange member"}
                      </p>
                      <p className="dot-mono text-[11px] uppercase tracking-wide text-muted-foreground">
                        {timeAgo(thread.createdAt)}
                      </p>
                    </div>
                  </div>
                  <p className="mt-2.5 whitespace-pre-wrap text-[15px] leading-relaxed text-muted-foreground">
                    {thread.body}
                  </p>
                  {user ? (
                    <button
                      type="button"
                      onClick={() => focusReply(thread.id)}
                      className="dot-mono mt-2 text-[11px] uppercase tracking-wide text-brand transition-colors hover:text-brand-hover"
                    >
                      Reply
                    </button>
                  ) : null}

                  {thread.replies.length > 0 ? (
                    <ul className="mt-4 space-y-4 border-l-2 border-border/70 pl-4">
                      {thread.replies.map((reply) => (
                        <li key={reply.id}>
                          <div className="flex items-center gap-2">
                            <span className="text-[13px] font-medium">
                              {reply.author.name ?? "IExchange member"}
                            </span>
                            <span className="dot-mono text-[10px] uppercase tracking-wide text-muted-foreground">
                              {timeAgo(reply.createdAt)}
                            </span>
                          </div>
                          <p className="mt-1 whitespace-pre-wrap text-[14px] leading-relaxed text-muted-foreground">
                            {reply.body}
                          </p>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
