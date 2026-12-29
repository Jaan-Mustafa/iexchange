import type { Metadata } from "next";
import Link from "next/link";
import { Globe, MapPin, Phone, Star } from "lucide-react";
import { JsonLd } from "@/components/json-ld";
import { PageShell } from "@/components/page-shell";
import { MACBOOK_DEALERS, telHref } from "@/lib/macbook-dealers";
import { SITE_URL } from "@/lib/seo";

const PATH = "/blog/best-second-hand-macbook-dealers-bangalore";

export const metadata: Metadata = {
  title: "30 Best Second-Hand MacBook Dealers in Bengaluru (2026)",
  description:
    "The 30 best places to buy a used or refurbished MacBook in Bengaluru, rated 4.7★+ on Google, grouped by area (SP Road, Indiranagar, Jayanagar, Koramangala, Whitefield) with phone numbers and a buyer checklist.",
  alternates: { canonical: PATH },
  openGraph: {
    title: "30 Best Second-Hand MacBook Dealers in Bengaluru (2026) · IExchangeHub",
    description:
      "Rated 4.7★+ on Google: 30 verified shops for used and refurbished MacBooks across Bengaluru (SP Road to Whitefield) with phone numbers and maps links.",
    url: `${SITE_URL}${PATH}`,
    type: "article",
  },
};

const FAQ = [
  {
    q: "Where can I buy a second-hand MacBook in Bengaluru?",
    a: "The densest cluster is SP Road (Nagarathpete) for refurbishers and repair counters, Indiranagar for used-MacBook specialists, Jayanagar for refurbishers like Refurb-Zone and Techno World, plus Whitefield and Koramangala laptop stores. This guide lists 30 shops rated 4.7★ and above on Google.",
  },
  {
    q: "What should I check before buying a used MacBook from a shop?",
    a: "Ask for battery cycle count (under 300 is excellent), Parts & Service History (no section = all original; 'Unknown Part' = third-party part), Apple Diagnostics result ADP000, MDM/Remote Management status, and True Tone in Displays. Our full 6-step MacBook checklist covers all tests.",
  },
  {
    q: "Is it cheaper to buy a used MacBook from a shop or an individual?",
    a: "Shops often price 10–25% above private sellers because they include checks, sometimes a short warranty and instant availability. Private sellers can be cheaper but you carry the verification yourself, always run the checks either way.",
  },
  {
    q: "What is a fair price for a used MacBook in Bengaluru?",
    a: "An M1 MacBook Air (8/256) in good condition with under 300 battery cycles typically trades around 45–55% of its launch price. M2 and M3 Airs hold a bit more; Pro models hold better than their headline depreciation suggests.",
  },
  {
    q: "Are refurbished MacBooks worth buying over new?",
    a: "For an M1 or M2 Air, yes, the savings are large and macOS still receives updates for years. Insist on a parts/service check (and True Tone working) to confirm the screen and internals are original.",
  },
];

function websiteLabel(url: string): string {
  try {
    const host = new URL(url).hostname.replace(/^www\./, "");
    if (host.includes("instagram.com")) return "Instagram";
    return host;
  } catch {
    return "Website";
  }
}

export default function MacbookDealersPage() {
  const total = MACBOOK_DEALERS.reduce(
    (sum, area) => sum + area.dealers.length,
    0,
  );
  const updated = new Date("2026-12-27T00:00:00").toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const itemList = {
    "@type": "ItemList",
    name: "30 Best Second-Hand MacBook Dealers in Bengaluru",
    numberOfItems: total,
    itemListElement: MACBOOK_DEALERS.flatMap((area) =>
      area.dealers.map((dealer, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "LocalBusiness",
          name: dealer.name,
          telephone: dealer.phone,
          address: {
            "@type": "PostalAddress",
            streetAddress: dealer.address,
            addressLocality: area.area.split(" (")[0],
            addressRegion: "Karnataka",
            addressCountry: "IN",
          },
          ...(dealer.rating
            ? {
                aggregateRating: {
                  "@type": "AggregateRating",
                  ratingValue: dealer.rating,
                  reviewCount: dealer.reviews ?? 1,
                },
              }
            : {}),
          url: dealer.website ?? dealer.mapsUrl,
        },
      })),
    ),
  };

  return (
    <PageShell className="max-w-3xl">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "BlogPosting",
              headline:
                "30 Best Second-Hand MacBook Dealers in Bengaluru (2026)",
              description:
                "30 rated used and refurbished MacBook dealers in Bengaluru, grouped by area with phone numbers and a buyer checklist.",
              url: `${SITE_URL}${PATH}`,
              datePublished: "2026-12-27",
              dateModified: "2026-12-27",
              author: { "@id": `${SITE_URL}/#organization` },
              publisher: { "@id": `${SITE_URL}/#organization` },
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                {
                  "@type": "ListItem",
                  position: 1,
                  name: "Home",
                  item: SITE_URL,
                },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: "Buying guides",
                  item: `${SITE_URL}/blog`,
                },
                {
                  "@type": "ListItem",
                  position: 3,
                  name: "Best second-hand MacBook dealers in Bengaluru",
                },
              ],
            },
            itemList,
            {
              "@type": "FAQPage",
              mainEntity: FAQ.map((item) => ({
                "@type": "Question",
                name: item.q,
                acceptedAnswer: { "@type": "Answer", text: item.a },
              })),
            },
          ],
        }}
      />

      <nav
        aria-label="Breadcrumb"
        className="dot-mono text-[12px] uppercase tracking-wide text-muted-foreground"
      >
        <Link href="/" className="transition-colors hover:text-foreground">
          Home
        </Link>
        <span className="mx-1.5">/</span>
        <Link href="/blog" className="transition-colors hover:text-foreground">
          Buying guides
        </Link>
      </nav>

      <article className="grotesk mt-4">
        <h1 className="h1-type max-w-2xl">
          30 Best Second-Hand MacBook Dealers in Bengaluru (2026)
        </h1>
        <p className="dot-mono mt-2 text-[12px] uppercase tracking-wide text-muted-foreground">
          Updated {updated} · 8 min read · Independent list, no paid placements
        </p>
        <p className="mt-5 max-w-2xl text-[17px] leading-relaxed">
          Looking for a reliable place to buy a used or refurbished MacBook in
          Bengaluru? We mapped Google ratings, reviews and speciality across 14
          localities and picked the {total} shops rated 4.7★ and above, from
          the refurbishers of SP Road and Indiranagar to specialists in
          Jayanagar, Koramangala and Whitefield. Call ahead, then use the{" "}
          <Link
            href="/blog/buy-second-hand-macbook"
            className="font-medium text-brand underline underline-offset-2 hover:text-brand-hover"
          >
            MacBook buying checklist
          </Link>{" "}
          before you pay.
        </p>

        <div className="mt-6 rounded-[16px] bg-surface p-5 text-[14px] leading-relaxed text-muted-foreground">
          <p className="text-[15px] font-semibold text-foreground">
            How we picked
          </p>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">
            <li>
              Google Maps rating <strong>4.7★ or higher</strong>, with review
              counts shown where Google publishes them
            </li>
            <li>
              Shops that actually <strong>sell or refurbish</strong> MacBooks
              and laptops (repair + sales counters included)
            </li>
            <li>
              No paid placements, no sponsored slots, ratings as listed on
              Google Maps on {updated}
            </li>
            <li>
              Call each shop before travelling, stock changes daily. Not
              affiliated with any shop.
            </li>
          </ul>
        </div>

        {MACBOOK_DEALERS.map((area) => (
          <section key={area.area} className="mt-10">
            <h2 className="text-[20px] font-semibold tracking-[-0.01em]">
              {area.area}
              <span className="dot-mono ml-2 align-middle text-[11px] uppercase tracking-wide text-muted-foreground">
                {area.dealers.length} shops
              </span>
            </h2>
            <p className="mt-1.5 text-[14px] leading-relaxed text-muted-foreground">
              {area.blurb}
            </p>
            <ul className="mt-4 space-y-3">
              {area.dealers.map((dealer) => (
                <li
                  key={dealer.name}
                  className="rounded-[14px] border border-border/70 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="text-[15px] font-semibold leading-snug">
                      {dealer.name}
                    </h3>
                    <span className="inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-1 text-[12px] font-medium">
                      <Star className="h-3 w-3 fill-current" />
                      {dealer.rating.toFixed(1)}
                      {dealer.reviews ? (
                        <span className="font-normal text-muted-foreground">
                          ({dealer.reviews})
                        </span>
                      ) : null}
                    </span>
                  </div>
                  <p className="mt-1 text-[13px] text-muted-foreground">
                    {dealer.speciality} · {dealer.address}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px]">
                    <a
                      href={telHref(dealer.phone)}
                      className="inline-flex items-center gap-1.5 font-medium text-brand hover:text-brand-hover"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      {dealer.phone}
                    </a>
                    {dealer.website ? (
                      <a
                        href={dealer.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
                      >
                        <Globe className="h-3.5 w-3.5" />
                        {websiteLabel(dealer.website)}
                      </a>
                    ) : null}
                    <a
                      href={dealer.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
                    >
                      <MapPin className="h-3.5 w-3.5" />
                      View on Google Maps
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <section className="mt-12" aria-label="Buyer checks">
          <h2 className="text-[20px] font-semibold tracking-[-0.01em]">
            Before you pay a shop: 5 checks that matter
          </h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-[15px] leading-relaxed text-muted-foreground">
            <li>
              <strong className="text-foreground">Battery cycle count</strong>, 
              Terminal:{" "}
              <code className="dot-mono rounded bg-surface px-1.5 py-0.5 text-[12px] text-foreground">
                system_profiler SPPowerDataType | grep -i cycle
              </code>{" "}
, under 300 is excellent, over 1000 means a new battery soon.
            </li>
            <li>
              <strong className="text-foreground">
                Parts &amp; Service History
              </strong>{" "}
, System Settings → General → About. No section = all original;
              &ldquo;Unknown Part&rdquo; = third-party part.
            </li>
            <li>
              <strong className="text-foreground">MDM / Remote Management</strong>{" "}
, an erase-and-setup test; a company login screen means walk
              away. Terminal:{" "}
              <code className="dot-mono rounded bg-surface px-1.5 py-0.5 text-[12px] text-foreground">
                sudo profiles status -type enrollment
              </code>
            </li>
            <li>
              <strong className="text-foreground">Apple Diagnostics</strong>, 
              hold power → Options → ⌘D; pass code is <code>ADP000</code>.
            </li>
            <li>
              <strong className="text-foreground">Display originality</strong>{" "}
, True Tone visible in Displays and 120 Hz ProMotion on Pro
              models.
            </li>
          </ol>
          <p className="mt-3 text-[15px] leading-relaxed">
            <Link
              href="/blog/buy-second-hand-macbook"
              className="font-medium text-brand underline underline-offset-2 hover:text-brand-hover"
            >
              Read the full 6-step second-hand MacBook buying guide →
            </Link>
          </p>
        </section>

        <section className="mt-10" aria-label="Frequently asked questions">
          <h2 className="text-[19px] font-semibold tracking-[-0.01em]">
            Frequently asked questions
          </h2>
          <dl className="mt-4 space-y-5">
            {FAQ.map((item) => (
              <div key={item.q}>
                <dt className="text-[15px] font-medium">{item.q}</dt>
                <dd className="mt-1.5 text-[15px] leading-relaxed text-muted-foreground">
                  {item.a}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </article>

      <div className="mt-10 grid gap-3 sm:grid-cols-2">
        <Link
          href="/listings?category=macbooks"
          className="group flex items-center justify-between gap-3 rounded-[18px] bg-surface p-5 transition-colors hover:bg-surface-strong/70"
        >
          <span>
            <span className="block text-[15px] font-semibold">
              Browse second-hand MacBooks in Bangalore
            </span>
            <span className="mt-0.5 block text-[13px] text-muted-foreground">
              Listings from individuals and stores, reviewed before they appear.
            </span>
          </span>
        </Link>
        <Link
          href="/post"
          className="group flex items-center justify-between gap-3 rounded-[18px] border border-border/70 p-5 transition-colors hover:bg-surface"
        >
          <span>
            <span className="block text-[15px] font-semibold">
              Run a MacBook store in Bangalore?
            </span>
            <span className="mt-0.5 block text-[13px] text-muted-foreground">
              Get a free storefront and list your stock, post as a Dealer.
            </span>
          </span>
        </Link>
      </div>
    </PageShell>
  );
}
