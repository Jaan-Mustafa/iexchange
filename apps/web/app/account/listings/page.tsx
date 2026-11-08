import type { Metadata } from "next";
import { PageShell } from "@/components/page-shell";
import { SellerListings } from "@/components/seller-listings";

export const metadata: Metadata = {
  title: "My listings",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function SellerListingsPage() {
  return (
    <PageShell>
      <SellerListings />
    </PageShell>
  );
}
