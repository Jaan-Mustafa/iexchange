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

type TabKey = "pending" | "active" | "rejected" | "reports";

const TABS: { key: TabKey; label: string; status?: string }[] = [
  { key: "pending", label: "Pending", status: "pending_review" },
  { key: "active", label: "Active", status: "active" },
  { key: "rejected", label: "Rejected", status: "rejected" },
  { key: "reports", label: "Reports" },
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
      const [statsData, listData] = await Promise.all([
        apiFetch("/admin/stats") as Promise<AdminStats>,
        tab === "reports"
          ? (apiFetch("/admin/reports?status=open") as Promise<{
              items: AdminReport[];
            }>)
          : (apiFetch(
              `/admin/listings?status=${
                TABS.find((item) => item.key === tab)?.status
              }&page=${page}&limit=${PAGE_SIZE}`,
            ) as Promise<{
              items: AdminListing[];
              total: number;
              hasMore: boolean;
            }>),
      ]);

      setStats(statsData);
      if (tab === "reports") {
        setReports((listData as { items: AdminReport[] }).items);
        setHasMore(false);
        setTotal((listData as { items: AdminReport[] }).items.length);
      } else {
        const data = listData as {
          items: AdminListing[];
          total: number;
          hasMore: boolean;
        };
        setListings(data.items);
        setTotal(data.total);
        setHasMore(data.hasMore);
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "request_failed");
    } finally {
      setBusy(null);
    }
  }, [page, state, tab]);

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
      <div className="rounded-card border border-border p-8 text-center">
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
          <h1 className="text-xl font-semibold">Moderation</h1>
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
                ? "bg-brand text-brand-foreground"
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
        />
      )}

      {tab !== "reports" && total > PAGE_SIZE && (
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
}: {
  listings: AdminListing[];
  busy: string | null;
  rejectingId: string | null;
  reason: string;
  onReason: (value: string) => void;
  onStartReject: (id: string) => void;
  onCancelReject: () => void;
  onDecide: (id: string, action: "approve" | "reject") => void;
}) {
  if (listings.length === 0) {
    return (
      <p className="rounded-card border border-border p-8 text-center text-sm text-muted-foreground">
        Nothing here right now.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-border rounded-card border border-border">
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
      <p className="rounded-card border border-border p-8 text-center text-sm text-muted-foreground">
        No open reports.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-border rounded-card border border-border">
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
