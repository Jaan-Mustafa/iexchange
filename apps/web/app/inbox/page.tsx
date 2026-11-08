import type { Metadata } from "next";
import { InboxList } from "@/components/inbox-list";
import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = {
  title: "Inbox",
  robots: { index: false, follow: false },
};

export default function InboxPage() {
  return (
    <PageShell>
      <div className="mb-8 space-y-1">
        <h1 className="h1-type">Inbox</h1>
        <p className="text-[15px] text-muted-foreground">
          Buyer and seller conversations.
        </p>
      </div>
      <InboxList />
    </PageShell>
  );
}
