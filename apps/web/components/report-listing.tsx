"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Flag, Loader2, X } from "lucide-react";
import {
  REPORT_REASONS,
  REPORT_REASON_LABELS,
} from "@iexchange/shared";
import { Button } from "@/components/ui/button";
import { API_URL, getToken } from "@/lib/auth";

export function ReportListing({ listingId }: { listingId: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<string>("");
  const [notes, setNotes] = useState("");
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  function close() {
    setOpen(false);
    setReason("");
    setNotes("");
    setError(null);
    setDone(false);
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!reason) return;

    setPending(true);
    setError(null);

    try {
      const token = getToken();
      const response = await fetch(
        `${API_URL}/listings/${listingId}/report`,
        {
          method: "POST",
          headers: {
            "content-type": "application/json",
            ...(token ? { authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            reason,
            notes: notes.trim() ? notes.trim() : undefined,
          }),
        },
      );

      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
      };

      if (!response.ok) {
        setError(
          data.error === "invalid_body"
            ? "Choose a reason before submitting."
            : data.error === "already_reported"
              ? "You have already reported this listing."
              : data.error === "cannot_report_own"
                ? "You can't report your own listing."
                : "Could not send the report. Please try again.",
        );
        return;
      }

      setDone(true);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 hover:text-foreground"
      >
        <Flag className="h-3.5 w-3.5" />
        Report this ad
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-3 sm:items-center"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="report-title"
            className="w-full max-w-md rounded-[24px] border border-border/70 bg-background p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="report-title" className="text-[19px] font-semibold">
                  Report this listing
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Tell us what’s wrong. Reports are reviewed by a human.
                </p>
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="Close"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-surface hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {done ? (
              <div className="mt-6 text-center">
                <CheckCircle2 className="mx-auto h-9 w-9 text-success" />
                <p className="mt-2 text-sm font-medium">
                  Thanks — we’ll review this ad.
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  We may remove it or contact the seller if it breaks our rules.
                </p>
                <Button className="mt-4" onClick={close}>
                  Close
                </Button>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="mt-4 space-y-3">
                <div className="space-y-1.5">
                  {REPORT_REASONS.map((value) => (
                    <label
                      key={value}
                      className="flex cursor-pointer items-center gap-2 rounded-[12px] bg-surface px-3.5 py-2.5 text-[14px] hover:bg-surface-strong/60 has-[:checked]:border-brand has-[:checked]:bg-brand-soft"
                    >
                      <input
                        type="radio"
                        name="reason"
                        value={value}
                        checked={reason === value}
                        onChange={() => setReason(value)}
                      />
                      {REPORT_REASON_LABELS[value]}
                    </label>
                  ))}
                </div>

                <label className="block space-y-1 text-sm">
                  <span className="text-muted-foreground">
                    Details (optional)
                  </span>
                  <textarea
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    rows={3}
                    maxLength={1000}
                    placeholder="Anything else we should know?"
                    className="w-full rounded-xl border border-border bg-background p-3.5 text-[15px] outline-none focus:border-brand"
                  />
                </label>

                {error && (
                  <p className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
                    {error}
                  </p>
                )}

                <Button
                  type="submit"
                  className="w-full"
                  disabled={!reason || pending}
                >
                  {pending && <Loader2 className="h-4 w-4 animate-spin" />}
                  Submit report
                </Button>
                <p className="text-center text-[11px] text-muted-foreground">
                  Reports can be submitted without an account.
                </p>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
