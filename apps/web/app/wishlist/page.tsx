import type { Metadata } from "next";
import Link from "next/link";
import { Heart } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageShell } from "@/components/page-shell";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Wishlist",
  alternates: { canonical: "/wishlist" },
};

export default function WishlistPage() {
  return (
    <PageShell>
      <div className="mb-6 space-y-1">
        <h1 className="h1-type">Wishlist</h1>
        <p className="text-[15px] text-muted-foreground">
          Devices you saved for later.
        </p>
      </div>
      <EmptyState
        icon={Heart}
        title="You haven't saved any devices yet"
        description="Saved devices are coming soon. For now, browse the latest listings in Bangalore."
        action={
          <Button asChild>
            <Link href="/listings">Discover devices</Link>
          </Button>
        }
      />
    </PageShell>
  );
}
