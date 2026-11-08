import type { Metadata } from "next";
import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <PageShell className="max-w-3xl space-y-4">
      <h1 className="text-2xl font-semibold">Terms of use</h1>
      <p className="text-sm leading-relaxed text-muted-foreground">
        This is a placeholder. IExchange lists devices on behalf of sellers and
        does not process payments in v1. Transactions happen between buyer and
        seller, offline. Sellers are responsible for the accuracy of their
        listings and for confirming that devices are not lost, stolen or
        Activation Locked.
      </p>
      <p className="text-sm leading-relaxed text-muted-foreground">
        Before launch, replace this page with reviewed terms covering listings,
        prohibited items, moderation, data handling under India&apos;s DPDP Act,
        and dispute policy.
      </p>
    </PageShell>
  );
}
