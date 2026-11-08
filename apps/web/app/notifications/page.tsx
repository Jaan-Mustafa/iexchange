import type { Metadata } from "next";
import { Bell } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = { title: "Notifications" };

export default function NotificationsPage() {
  return (
    <PageShell>
      <div className="mb-6 space-y-1">
        <h1 className="text-2xl font-semibold">Notifications</h1>
        <p className="text-sm text-muted-foreground">
          Listing approvals, expiry reminders and report updates.
        </p>
      </div>
      <EmptyState
        icon={Bell}
        title="No notifications"
        description="Check back here for updates on your listings and reports."
      />
    </PageShell>
  );
}
