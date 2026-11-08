import type { Metadata } from "next";
import { MessageCircle } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = { title: "Inbox" };

export default function InboxPage() {
  return (
    <PageShell>
      <div className="mb-6 space-y-1">
        <h1 className="text-2xl font-semibold">Inbox</h1>
        <p className="text-sm text-muted-foreground">
          Buyer and seller conversations.
        </p>
      </div>
      <EmptyState
        icon={MessageCircle}
        title="No conversations yet"
        description="In v1, contact happens over WhatsApp. In-app chat is the next phase — the design is ready in docs/Product/USER_FLOWS.md."
      />
    </PageShell>
  );
}
