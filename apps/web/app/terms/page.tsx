import type { Metadata } from "next";
import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = {
  title: "Terms",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <PageShell className="max-w-[720px] space-y-5">
      <h1 className="h1-type">Terms of use</h1>
      <p className="text-[15px] leading-relaxed text-muted-foreground">
        This is a placeholder. IExchange lists devices on behalf of sellers and
        does not process payments in v1. Transactions happen between buyer and
        seller, offline. Sellers are responsible for the accuracy of their
        listings and for confirming that devices are not lost, stolen or
        Activation Locked.
      </p>
      <p className="text-[15px] leading-relaxed text-muted-foreground">
        Before launch, replace this page with reviewed terms covering listings,
        prohibited items, moderation, data handling under India&apos;s DPDP Act,
        and dispute policy.
      </p>
    </PageShell>
  );
}
