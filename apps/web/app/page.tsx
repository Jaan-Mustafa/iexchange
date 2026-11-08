import Link from "next/link";
import { ChevronRight, ShieldCheck, Sparkles } from "lucide-react";
import { CategoryGrid } from "@/components/category-grid";
import { ListingGrid } from "@/components/listing-card";
import { PageShell } from "@/components/page-shell";
import { TrustBanner } from "@/components/trust-banner";
import { getListings } from "@/lib/api";

export const revalidate = 30;

export default async function HomePage() {
  const { items } = await getListings({ limit: 8 });

  return (
    <PageShell className="space-y-10">
      <section className="rounded-card border border-border bg-surface p-6 sm:p-10">
        <p className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
          <Sparkles className="h-3.5 w-3.5 text-brand" />
          Bangalore&apos;s Apple-only marketplace
        </p>
        <h1 className="mt-4 max-w-2xl text-3xl font-semibold leading-tight sm:text-4xl">
          Buy and sell used Apple products, without the guesswork.
        </h1>
        <p className="mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">
          Every listing shows condition, battery health and Activation Lock
          status. Verified dealers and individuals, right in your neighbourhood.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/listings"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand px-4 text-sm font-medium text-brand-foreground hover:bg-brand/90"
          >
            Browse listings
            <ChevronRight className="h-4 w-4" />
          </Link>
          <Link
            href="/post"
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-medium hover:bg-surface-strong/60"
          >
            Sell your device
          </Link>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-success" />
            Verified sellers
          </span>
          <span>Battery health on every listing</span>
          <span>Activation Lock checked</span>
        </div>
      </section>

      <CategoryGrid />

      <TrustBanner />

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold">Fresh recommendations</h2>
            <p className="text-sm text-muted-foreground">
              Newly listed Apple devices in Bangalore
            </p>
          </div>
          <Link
            href="/listings"
            className="inline-flex items-center gap-1 text-sm font-medium text-brand hover:underline"
          >
            View all
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
        <ListingGrid listings={items} />
      </section>
    </PageShell>
  );
}
