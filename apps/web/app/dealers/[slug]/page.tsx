import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MapPin, ShieldCheck } from "lucide-react";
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
    <PageShell className="space-y-12">
      <header className="border-b border-border/70 pb-8">
        <p className="text-[13px] text-muted-foreground">Dealer</p>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="h1-type">{data.dealer.shopName}</h1>
          {data.dealer.verifiedAt && (
            <Badge variant="verified">
              <ShieldCheck className="h-3 w-3" />
              Verified
            </Badge>
          )}
        </div>
        <p className="mt-3 flex items-center gap-1.5 text-[14px] text-muted-foreground">
          <MapPin className="h-4 w-4" />
          {data.dealer.area ?? data.dealer.city}
          {data.dealer.address ? ` · ${data.dealer.address}` : ""}
        </p>
        <p className="mt-1 text-[14px] text-muted-foreground">
          {data.items.length} active{" "}
          {data.items.length === 1 ? "listing" : "listings"}
        </p>
      </header>

      <section>
        <h2 className="h2-type">Listings</h2>
        <ListingGrid listings={data.items} className="mt-8" />
      </section>
    </PageShell>
  );
}
