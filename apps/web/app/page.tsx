import Link from "next/link";
import { Search } from "lucide-react";
import { CategoryGrid } from "@/components/category-grid";
import { ListingGrid } from "@/components/listing-card";
import { PageShell } from "@/components/page-shell";
import { TrustBanner } from "@/components/trust-banner";
import { getListings } from "@/lib/api";
import { formatPrice } from "@/lib/utils";

export const revalidate = 30;

export default async function HomePage() {
  const { items } = await getListings({ limit: 8 });
  const featured = items.find((listing) => listing.images.length > 0);

  return (
    <PageShell className="space-y-16 sm:space-y-20 lg:space-y-24">
      <section className="overflow-hidden rounded-[28px] bg-[#0b0b0c] text-white">
        <div className="grid grid-cols-1 min-w-0 gap-10 p-6 sm:p-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:p-14">
          <div className="min-w-0">
            <p className="text-[13px] text-white/55">
              Bangalore · used Apple, checked
            </p>
            <h1 className="display-type mt-5 max-w-xl">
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
                placeholder="Search iPhone, MacBook, AirPods"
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
            {featured ? (
              <Link href={`/listings/${featured.id}`} className="group block">
                <div className="aspect-[4/3] w-full overflow-hidden rounded-[22px] bg-white/5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={featured.images[0].url}
                    alt={featured.title}
                    className="h-full w-full max-w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.015]"
                  />
                </div>
                <div className="mt-4 flex items-baseline justify-between gap-4 text-[13px] text-white/60">
                  <span className="truncate">{featured.title}</span>
                  <span className="tnum shrink-0 text-white/85">
                    {formatPrice(featured.price)}
                  </span>
                </div>
              </Link>
            ) : (
              <div className="flex aspect-[4/3] items-end rounded-[22px] bg-white/[0.04] p-8">
                <p className="display-type text-white/15">
                  iPhone.
                  <br />
                  MacBook.
                  <br />
                  iPad.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      <CategoryGrid />

      <section>
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="h2-type">Latest in Bangalore</h2>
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

      <TrustBanner />
    </PageShell>
  );
}
