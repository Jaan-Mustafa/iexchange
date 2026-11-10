import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { CategoryGrid } from "@/components/category-grid";
import { GradientHeading } from "@/components/gradient-heading";
import { GuidesSection } from "@/components/guides-section";
import { ListingGrid } from "@/components/listing-card";
import { PageShell } from "@/components/page-shell";
import { TrustBanner } from "@/components/trust-banner";
import { getListings } from "@/lib/api";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export const revalidate = 30;

export default async function HomePage() {
  const { items } = await getListings({ limit: 8 });

  return (
    <PageShell className="space-y-16 sm:space-y-20 lg:space-y-24">
      <section className="overflow-hidden rounded-[28px] bg-[#0b0b0c] text-white">
        <div className="grid grid-cols-1 min-w-0 gap-10 p-6 sm:p-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:p-14">
          <div className="min-w-0">
            <p className="text-[13px] text-white/55">
              Bangalore · used Apple, checked
            </p>
            <h1 className="display-type gradient-title mt-5 max-w-xl">
              The good kind of upgrade.
            </h1>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-white/65">
              iPhones, MacBooks, iPads and more from people and dealers around
              the city — with condition, battery health and lock status up
              front.
            </p>

            <form
              action="/listings"
              className="mt-8 flex max-w-md items-center gap-2 rounded-full bg-white p-1 pl-4"
            >
              <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
              <input
                name="q"
                type="search"
                placeholder="Search iPhone, MacBook"
                className="h-10 min-w-0 flex-1 bg-transparent text-[15px] text-foreground outline-none placeholder:text-muted-foreground"
              />
              <button
                type="submit"
                className="h-9 shrink-0 rounded-full bg-foreground px-4 text-[13px] font-medium text-white transition-colors hover:bg-foreground/90"
              >
                Search
              </button>
            </form>

            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-white/50">
              <span>Reviewed listings</span>
              <span>Masked contact</span>
              <span>Bangalore only</span>
            </div>
          </div>

          <div className="min-w-0">
            <div className="aspect-[4/3] w-full overflow-hidden rounded-[22px] bg-[#f5f5f7]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/categories/iphones.webp"
                alt="iPhone lineup"
                className="h-full w-full object-contain"
              />
            </div>
            <div className="mt-4 flex items-baseline justify-between gap-4 text-[13px] text-white/60">
              <span>iPhones, MacBooks, iPads and more.</span>
              <Link
                href="/listings"
                className="shrink-0 text-white/85 transition-colors hover:text-white"
              >
                Browse
              </Link>
            </div>
          </div>
        </div>
      </section>

      <CategoryGrid />

      <section>
        <div className="flex items-end justify-between gap-4">
          <div>
            <GradientHeading highlight="Latest" rest="in Bangalore" />
            <p className="mt-1.5 text-[14px] text-muted-foreground">
              Newly listed Apple devices, reviewed before they appear.
            </p>
          </div>
          <Link
            href="/listings"
            className="shrink-0 text-[13px] font-medium text-brand transition-colors hover:text-brand-hover"
          >
            See all
          </Link>
        </div>
        <ListingGrid listings={items} className="mt-8" />
      </section>

      <GuidesSection />

      <TrustBanner />
    </PageShell>
  );
}
