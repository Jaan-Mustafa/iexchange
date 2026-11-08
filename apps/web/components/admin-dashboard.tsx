"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { API_URL, fetchMe, getToken } from "@/lib/auth";
import { cn, formatPrice, timeAgo } from "@/lib/utils";

type AdminListing = {
  id: string;
  sellerId: string;
  title: string;
  model: string;
  price: number;
  area: string | null;
  status: string;
  rejectionReason: string | null;
  createdAt: number | null;
  sellerName: string | null;
  sellerPhone: string | null;
  images: {
    id: string;
    url: string;
    thumbUrl: string;
    sortOrder: number;
  }[];
};

type AdminStats = {
  pending: number;
  active: number;
  rejected: number;
  openReports: number;
};

type AdminReport = {
  id: string;
  listingId: string;
  listingTitle: string | null;
  reason: string;
  notes: string | null;
  status: string;
  createdAt: number | null;
};

type AdminUser = {
  id: string;
  email: string | null;
  name: string | null;
  phone: string | null;
  role: string;
  bannedAt: number | null;
  createdAt: number | null;
};

type AdminChatReport = {
  id: string;
  conversationId: string;
  messageId: string | null;
  reporterName: string | null;
  reason: string;
  notes: string | null;
  status: string;
  createdAt: number | null;
  listingTitle: string | null;
};

type TabKey =
  | "pending"
  | "active"
  | "rejected"
  | "reports"
  | "chat"
  | "users";

const TABS: { key: TabKey; label: string; status?: string }[] = [
  { key: "pending", label: "Pending", status: "pending_review" },
  { key: "active", label: "Active", status: "active" },
  { key: "rejected", label: "Rejected", status: "rejected" },
  { key: "reports", label: "Reports" },
  { key: "chat", label: "Chat reports" },
  { key: "users", label: "Users" },
];

const PAGE_SIZE = 20;

async function apiFetch(path: string, init?: RequestInit) {
  const token = getToken();
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      ...(init?.body ? { "content-type": "application/json" } : {}),
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...init?.headers,
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error((data as { error?: string }).error ?? "request_failed");
  }
  return data;
}

export function AdminDashboard() {
  const router = useRouter();
  const [state, setState] = useState<"loading" | "denied" | "ready">("loading");
  const [tab, setTab] = useState<TabKey>("pending");
  const [page, setPage] = useState(1);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [listings, setListings] = useState<AdminListing[]>([]);
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [chatReports, setChatReports] = useState<AdminChatReport[]>([]);
  const [usersList, setUsersList] = useState<AdminUser[]>([]);
  const [userQuery, setUserQuery] = useState("");
  const [userSearch, setUserSearch] = useState("");
  const [hasMore, setHasMore] = useState(false);
  const [total, setTotal] = useState(0);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [reason, setReason] = useState("");

  useEffect(() => {
    let active = true;
    if (!getToken()) {
      router.replace("/login?next=/admin");
      return;
    }

    fetchMe()
      .then((user) => {
        if (!active) return;
        if (!user) {
          router.replace("/login?next=/admin");
        } else if (user.role !== "admin") {
          setState("denied");
        } else {
          setState("ready");
        }
      })
      .catch(() => active && setState("denied"));

    return () => {
      active = false;
    };
  }, [router]);

  const load = useCallback(async () => {
    if (state !== "ready") return;
    setError(null);
    setBusy("load");

    try {
      const statsPromise = apiFetch("/admin/stats") as Promise<AdminStats>;

      if (tab === "reports") {
        const [statsData, listData] = await Promise.all([
          statsPromise,
          apiFetch("/admin/reports?status=open") as Promise<{
            items: AdminReport[];
          }>,
        ]);
        setStats(statsData);
        setReports(listData.items);
        setHasMore(false);
        setTotal(listData.items.length);
      } else if (tab === "chat") {
        const [statsData, listData] = await Promise.all([
          statsPromise,
          apiFetch("/admin/conversation-reports?status=open") as Promise<{
            items: AdminChatReport[];
          }>,
        ]);
        setStats(statsData);
        setChatReports(listData.items);
        setHasMore(false);
        setTotal(listData.items.length);
      } else if (tab === "users") {
        const [statsData, listData] = await Promise.all([
          statsPromise,
          apiFetch(
            `/admin/users?limit=100${
              userSearch ? `&q=${encodeURIComponent(userSearch)}` : ""
            }`,
          ) as Promise<{ items: AdminUser[] }>,
        ]);
        setStats(statsData);
        setUsersList(listData.items);
        setHasMore(false);
        setTotal(listData.items.length);
      } else {
        const [statsData, listData] = await Promise.all([
          statsPromise,
          apiFetch(
            `/admin/listings?status=${
              TABS.find((item) => item.key === tab)?.status
            }&page=${page}&limit=${PAGE_SIZE}`,
          ) as Promise<{
            items: AdminListing[];
            total: number;
            hasMore: boolean;
          }>,
        ]);
        setStats(statsData);
        setListings(listData.items);
        setTotal(listData.total);
        setHasMore(listData.hasMore);
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "request_failed");
    } finally {
      setBusy(null);
    }
  }, [page, state, tab, userSearch]);

  useEffect(() => {
    void load();
  }, [load]);

  async function decide(id: string, action: "approve" | "reject") {
    setBusy(id);
    setError(null);
    try {
      await apiFetch(`/admin/listings/${id}`, {
        method: "PATCH",
        body: JSON.stringify(
          action === "reject" ? { action, reason } : { action },
        ),
      });
      setRejectingId(null);
      setReason("");
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "request_failed");
    } finally {
      setBusy(null);
    }
  }

  async function removeListing(id: string) {
    if (
      !window.confirm(
        "Remove this listing? Its photos will be deleted and it will disappear from search.",
      )
    ) {
      return;
    }

    setBusy(id);
    setError(null);
    try {
      await apiFetch(`/admin/listings/${id}/remove`, {
        method: "PATCH",
        body: "{}",
      });
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "request_failed");
    } finally {
      setBusy(null);
    }
  }

  async function resolveChatReport(
    id: string,
    action: "resolve" | "dismiss",
  ) {
    setBusy(id);
    setError(null);
    try {
      await apiFetch(`/admin/conversation-reports/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ action }),
      });
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "request_failed");
    } finally {
      setBusy(null);
    }
  }

  async function setUserBan(id: string, action: "ban" | "unban") {
    if (
      action === "ban" &&
      !window.confirm(
        "Ban this user? They will be signed out and all their listings removed.",
      )
    ) {
      return;
    }

    setBusy(id);
    setError(null);
    try {
      await apiFetch(`/admin/users/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ action }),
      });
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "request_failed");
    } finally {
      setBusy(null);
    }
  }

  async function resolveReport(id: string, action: "resolve" | "dismiss") {
    setBusy(id);
    setError(null);
    try {
      await apiFetch(`/admin/reports/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ action }),
      });
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "request_failed");
    } finally {
      setBusy(null);
    }
  }

  if (state === "loading") {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" /> Checking access…
      </div>
    );
  }

  if (state === "denied") {
    return (
      <div className="rounded-[14px] border border-border/70 p-8 text-center">
        <p className="text-lg font-medium">Admins only</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Your account does not have access to the moderation portal.
        </p>
        <Button asChild variant="outline" className="mt-4">
          <Link href="/">Back to home</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[24px] font-semibold tracking-[-0.01em]">Moderation</h1>
          <p className="text-sm text-muted-foreground">
            Review listings and reports before they reach buyers.
          </p>
        </div>
        {stats && (
          <div className="flex flex-wrap gap-2 text-xs">
            <Badge variant="warning">Pending {stats.pending}</Badge>
            <Badge variant="success">Active {stats.active}</Badge>
            <Badge variant="danger">Rejected {stats.rejected}</Badge>
            <Badge variant="outline">Open reports {stats.openReports}</Badge>
          </div>
        )}
      </header>

      <div className="flex flex-wrap gap-1 border-b border-border pb-2">
        {TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => {
              setTab(item.key);
              setPage(1);
              setRejectingId(null);
            }}
            className={cn(
              "rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
              tab === item.key
                ? "bg-foreground text-white"
                : "text-muted-foreground hover:bg-surface",
            )}
          >
            {item.label}
            {item.key === "pending" && stats?.pending
              ? ` (${stats.pending})`
              : ""}
            {item.key === "reports" && stats?.openReports
              ? ` (${stats.openReports})`
              : ""}
          </button>
        ))}
      </div>

      {error && (
        <p className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
          {error}
        </p>
      )}

      {busy === "load" ? (
        <div className="flex items-center gap-2 py-8 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading…
        </div>
      ) : tab === "reports" ? (
        <ReportsList
          reports={reports}
          busy={busy}
          onAction={resolveReport}
        />
      ) : tab === "chat" ? (
        <ChatReportsList
          reports={chatReports}
          busy={busy}
          onAction={resolveChatReport}
        />
      ) : tab === "users" ? (
        <UsersList
          users={usersList}
          query={userQuery}
          busy={busy}
          onQuery={setUserQuery}
          onSearch={() => {
            setPage(1);
            setUserSearch(userQuery.trim());
          }}
          onAction={setUserBan}
        />
      ) : (
        <ListingsList
          listings={listings}
          busy={busy}
          rejectingId={rejectingId}
          reason={reason}
          onReason={setReason}
          onStartReject={(id) => {
            setRejectingId(id);
            setReason("");
          }}
          onCancelReject={() => {
            setRejectingId(null);
            setReason("");
          }}
          onDecide={decide}
          onRemove={removeListing}
        />
      )}

      {tab !== "reports" &&
        tab !== "chat" &&
        tab !== "users" &&
        total > PAGE_SIZE && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">
            Page {page} · {total} total
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((value) => Math.max(1, value - 1))}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={!hasMore}
              onClick={() => setPage((value) => value + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function ListingsList({
  listings,
  busy,
  rejectingId,
  reason,
  onReason,
  onStartReject,
  onCancelReject,
  onDecide,
  onRemove,
}: {
  listings: AdminListing[];
  busy: string | null;
  rejectingId: string | null;
  reason: string;
  onReason: (value: string) => void;
  onStartReject: (id: string) => void;
  onCancelReject: () => void;
  onDecide: (id: string, action: "approve" | "reject") => void;
  onRemove: (id: string) => void;
}) {
  if (listings.length === 0) {
    return (
      <p className="rounded-[14px] border border-border/70 p-8 text-center text-sm text-muted-foreground">
        Nothing here right now.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-border rounded-[14px] border border-border/70">
      {listings.map((listing) => (
        <li key={listing.id} className="p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex min-w-0 gap-3">
              <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-surface">
                {listing.images[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={listing.images[0].thumbUrl}
                    alt={listing.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[10px] text-muted-foreground">
                    No photo
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <Link
                  href={`/listings/${listing.id}`}
                  className="block truncate font-medium hover:underline"
                >
                  {listing.title}
                </Link>
                <p className="truncate text-sm text-muted-foreground">
                  {listing.model} · {listing.area ?? "Bangalore"}
                  {listing.sellerName ? ` · ${listing.sellerName}` : ""}
                  {listing.createdAt ? ` · ${timeAgo(listing.createdAt)}` : ""}
                </p>
                <p className="mt-1 text-sm font-semibold">
                  {formatPrice(listing.price)}
                </p>
                {listing.status === "rejected" && listing.rejectionReason && (
                  <p className="mt-1 text-xs text-danger">
                    Reason: {listing.rejectionReason}
                  </p>
                )}
              </div>
            </div>

            {listing.status === "pending_review" && (
              <div className="flex gap-2">
                <Button
                  size="sm"
                  disabled={busy === listing.id}
                  onClick={() => onDecide(listing.id, "approve")}
                >
                  {busy === listing.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ShieldCheck className="h-4 w-4" />
                  )}
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => onStartReject(listing.id)}
                >
                  Reject
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={busy === listing.id}
                  onClick={() => onRemove(listing.id)}
                >
                  Remove
                </Button>
              </div>
            )}

            {listing.status === "active" && (
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={busy === listing.id}
                  onClick={() => onRemove(listing.id)}
                >
                  Remove
                </Button>
              </div>
            )}
          </div>

          {rejectingId === listing.id && (
            <div className="mt-3 space-y-2 rounded-lg bg-surface p-3">
              <textarea
                value={reason}
                onChange={(event) => onReason(event.target.value)}
                rows={2}
                maxLength={500}
                placeholder="Reason for rejection (shown to the seller)"
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-brand"
              />
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="destructive"
                  disabled={reason.trim().length < 3 || busy === listing.id}
                  onClick={() => onDecide(listing.id, "reject")}
                >
                  Confirm rejection
                </Button>
                <Button size="sm" variant="ghost" onClick={onCancelReject}>
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

function ReportsList({
  reports,
  busy,
  onAction,
}: {
  reports: AdminReport[];
  busy: string | null;
  onAction: (id: string, action: "resolve" | "dismiss") => void;
}) {
  if (reports.length === 0) {
    return (
      <p className="rounded-[14px] border border-border/70 p-8 text-center text-sm text-muted-foreground">
        No open reports.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-border rounded-[14px] border border-border/70">
      {reports.map((report) => (
        <li
          key={report.id}
          className="flex flex-wrap items-start justify-between gap-3 p-4"
        >
          <div className="min-w-0">
            <p className="font-medium">
              {report.listingTitle ?? "Listing removed"}
            </p>
            <p className="text-sm text-muted-foreground">
              {report.reason}
              {report.notes ? ` · ${report.notes}` : ""}
              {report.createdAt ? ` · ${timeAgo(report.createdAt)}` : ""}
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={busy === report.id}
              onClick={() => onAction(report.id, "resolve")}
            >
              Resolve
            </Button>
            <Button
              size="sm"
              variant="ghost"
              disabled={busy === report.id}
              onClick={() => onAction(report.id, "dismiss")}
            >
              Dismiss
            </Button>
          </div>
        </li>
      ))}
    </ul>
  );
}

function UsersList({
  users,
  query,
  busy,
  onQuery,
  onSearch,
  onAction,
}: {
  users: AdminUser[];
  query: string;
  busy: string | null;
  onQuery: (value: string) => void;
  onSearch: () => void;
  onAction: (id: string, action: "ban" | "unban") => void;
}) {
  return (
    <div className="space-y-3">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSearch();
        }}
        className="flex gap-2"
      >
        <input
          value={query}
          onChange={(event) => onQuery(event.target.value)}
          placeholder="Search email or name"
          className="h-9 flex-1 rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-brand"
        />
        <Button type="submit" size="sm" variant="outline">
          Search
        </Button>
      </form>

      {users.length === 0 ? (
        <p className="rounded-[14px] border border-border/70 p-8 text-center text-sm text-muted-foreground">
          No users found.
        </p>
      ) : (
        <ul className="divide-y divide-border rounded-[14px] border border-border/70">
          {users.map((user) => (
            <li
              key={user.id}
              className="flex flex-wrap items-start justify-between gap-3 p-4"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate font-medium">
                    {user.name ?? user.email ?? user.id.slice(0, 8)}
                  </p>
                  <Badge variant="outline">{user.role}</Badge>
                  {user.bannedAt && <Badge variant="danger">Banned</Badge>}
                </div>
                <p className="truncate text-sm text-muted-foreground">
                  {user.email ?? "no email"}
                  {user.phone ? ` · ${user.phone}` : ""}
                  {user.createdAt ? ` · joined ${timeAgo(user.createdAt)}` : ""}
                </p>
              </div>

              {user.role !== "admin" && (
                <Button
                  size="sm"
                  variant={user.bannedAt ? "outline" : "destructive"}
                  disabled={busy === user.id}
                  onClick={() =>
                    onAction(user.id, user.bannedAt ? "unban" : "ban")
                  }
                >
                  {busy === user.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : user.bannedAt ? (
                    "Unban"
                  ) : (
                    "Ban"
                  )}
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ChatReportsList({
  reports,
  busy,
  onAction,
}: {
  reports: AdminChatReport[];
  busy: string | null;
  onAction: (id: string, action: "resolve" | "dismiss") => void;
}) {
  const [openId, setOpenId] = useState<string | null>(null);

  if (reports.length === 0) {
    return (
      <p className="rounded-[14px] border border-border/70 p-8 text-center text-sm text-muted-foreground">
        No open chat reports.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-border rounded-[14px] border border-border/70">
      {reports.map((report) => (
        <li key={report.id} className="p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-medium">
                {report.listingTitle ?? "Listing removed"}
              </p>
              <p className="text-sm text-muted-foreground">
                {report.reason}
                {report.notes ? ` · ${report.notes}` : ""}
                {report.reporterName ? ` · by ${report.reporterName}` : ""}
                {report.createdAt ? ` · ${timeAgo(report.createdAt)}` : ""}
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  setOpenId(openId === report.conversationId ? null : report.conversationId)
                }
              >
                {openId === report.conversationId ? "Hide" : "View chat"}
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={busy === report.id}
                onClick={() => onAction(report.id, "resolve")}
              >
                Resolve
              </Button>
              <Button
                size="sm"
                variant="ghost"
                disabled={busy === report.id}
                onClick={() => onAction(report.id, "dismiss")}
              >
                Dismiss
              </Button>
            </div>
          </div>
          {openId === report.conversationId && (
            <ChatTranscript conversationId={report.conversationId} />
          )}
        </li>
      ))}
    </ul>
  );
}

function ChatTranscript({ conversationId }: { conversationId: string }) {
  const [data, setData] = useState<{
    listing: { title: string } | null;
    buyer: { id: string; name: string | null } | null;
    seller: { id: string; name: string | null } | null;
    messages: {
      id: string;
      body: string;
      senderId: string;
      createdAt: number | null;
    }[];
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch(`/admin/conversations/${conversationId}`)
      .then((result) => {
        if (active) setData(result as typeof data);
      })
      .catch(() => active && setError("Could not load this conversation."));
    return () => {
      active = false;
    };
  }, [conversationId]);

  if (error) {
    return <p className="mt-3 text-sm text-danger">{error}</p>;
  }

  if (!data) {
    return (
      <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading chat…
      </p>
    );
  }

  return (
    <div className="mt-3 max-h-80 space-y-2 overflow-y-auto rounded-lg bg-surface p-3">
      {data.messages.length === 0 && (
        <p className="text-sm text-muted-foreground">No messages.</p>
      )}
      {data.messages.map((message) => {
        const fromBuyer = message.senderId === data.buyer?.id;
        return (
          <div key={message.id} className="text-sm">
            <span className="font-medium">
              {fromBuyer ? data.buyer?.name ?? "Buyer" : data.seller?.name ?? "Seller"}
            </span>
            <span className="text-muted-foreground">
              {message.createdAt ? ` · ${timeAgo(message.createdAt)}` : ""}
            </span>
            <p className="whitespace-pre-wrap break-words">{message.body}</p>
          </div>
        );
      })}
    </div>
  );
}
