import type { Metadata } from "next";
import Link from "next/link";
import { Heart } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageShell } from "@/components/page-shell";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Wishlist" };

export default function WishlistPage() {
  return (
    <PageShell>
      <div className="mb-6 space-y-1">
        <h1 className="text-2xl font-semibold">Wishlist</h1>
        <p className="text-sm text-muted-foreground">
          Devices you saved for later.
        </p>
      </div>
      <EmptyState
        icon={Heart}
        title="You haven't saved any devices yet"
        description="Tap the heart on a listing to keep it here. Saved items sync once phone sign-in is enabled."
        action={
          <Button asChild>
            <Link href="/listings">Discover devices</Link>
          </Button>
        }
      />
    </PageShell>
  );
}
