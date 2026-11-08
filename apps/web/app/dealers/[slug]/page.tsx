import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MapPin, ShieldCheck, Store } from "lucide-react";
import { ListingGrid } from "@/components/listing-card";
import { PageShell } from "@/components/page-shell";
import { Badge } from "@/components/ui/badge";
import { getDealer } from "@/lib/api";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getDealer(slug);
  if (!data) return { title: "Dealer not found" };
  return {
    title: data.dealer.shopName,
    description: `${data.dealer.shopName} — used Apple products in ${data.dealer.area ?? data.dealer.city}.`,
  };
}

export default async function DealerPage({ params }: { params: Params }) {
  const { slug } = await params;
  const data = await getDealer(slug);
  if (!data) notFound();

  return (
    <PageShell className="space-y-6">
      <section className="rounded-card border border-border bg-surface p-6">
        <div className="flex items-start gap-4">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-background text-brand">
            <Store className="h-6 w-6" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold">{data.dealer.shopName}</h1>
              {data.dealer.verifiedAt && (
                <Badge variant="verified">
                  <ShieldCheck className="h-3 w-3" />
                  Verified dealer
                </Badge>
              )}
            </div>
            <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4" />
              {data.dealer.area ?? data.dealer.city}
              {data.dealer.address ? ` · ${data.dealer.address}` : ""}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              {data.items.length} active listings
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Listings by this dealer</h2>
        <ListingGrid listings={data.items} />
      </section>
    </PageShell>
  );
}
