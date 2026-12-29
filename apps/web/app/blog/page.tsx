import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { PageShell } from "@/components/page-shell";
import { GUIDES } from "@/lib/guides";
import { SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Second-hand Apple buying guides — iPhones, MacBooks, iPads and more",
  description:
    "Expert checklists for buying used Apple products in Bangalore: what to verify on a second-hand iPhone, MacBook, iPad, Apple Watch and AirPods before you pay.",
  alternates: { canonical: "/blog" },
  openGraph: {
    title: "Second-hand Apple buying guides · IExchange",
    description:
      "What to check before buying a used iPhone, MacBook, iPad, Apple Watch or AirPods — battery health, Activation Lock, fair prices and scam red flags.",
    url: `${SITE_URL}/blog`,
    type: "website",
  },
};

export default function BlogPage() {
  return (
    <PageShell className="max-w-3xl">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Blog",
          "@id": `${SITE_URL}/blog#blog`,
          name: "IExchange buying guides",
          description:
            "Checklists and guides for buying second-hand Apple products in Bangalore.",
          url: `${SITE_URL}/blog`,
          publisher: { "@id": `${SITE_URL}/#organization` },
          blogPost: GUIDES.map((guide) => ({
            "@type": "BlogPosting",
            headline: guide.title,
            description: guide.description,
            url: `${SITE_URL}/blog/${guide.slug}`,
            dateModified: guide.updatedAt,
          })),
        }}
      />

      <h1 className="h1-type grotesk">
        Guide to buying second-hand Apple products
      </h1>
      <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">
        Everything we check before a listing goes live — IMEI and MDM
        unlock checks, battery diagnostics, part-authenticity tests and fair
        local pricing. Pick your device below.
      </p>

      <ul className="mt-8 divide-y divide-border/70">
        {GUIDES.map((guide) => (
          <li key={guide.slug} className="py-5">
            <Link
              href={`/blog/${guide.slug}`}
              className="group block rounded-lg"
            >
              <p className="dot-mono text-[12px] font-medium uppercase tracking-wide text-brand">
                Second-hand {guide.device} guide
              </p>
              <h2 className="grotesk mt-1 text-[17px] font-semibold leading-snug transition-colors group-hover:text-brand">
                {guide.title}
              </h2>
              <p className="mt-1.5 text-[14px] leading-relaxed text-muted-foreground">
                {guide.description}
              </p>
              <p className="dot-mono mt-2 text-[11px] uppercase tracking-wide text-muted-foreground">
                Updated{" "}
                {new Date(`${guide.updatedAt}T00:00:00`).toLocaleDateString(
                  "en-IN",
                  { day: "numeric", month: "short", year: "numeric" },
                )}{" "}
                · {guide.readTime}
              </p>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-10 rounded-[18px] border border-border/70 p-5">
        <p className="dot-mono text-[12px] font-medium uppercase tracking-wide text-brand">
          Dealer directory
        </p>
        <h2 className="grotesk mt-1 text-[17px] font-semibold leading-snug">
          <Link href="/blog/best-second-hand-macbook-dealers-bangalore" className="transition-colors hover:text-brand">
            30 best second-hand MacBook dealers in Bengaluru (2026)
          </Link>
        </h2>
        <p className="mt-1.5 text-[14px] leading-relaxed text-muted-foreground">
          Rated 4.7★+ on Google — grouped by area (SP Road, Indiranagar,
          Jayanagar, Koramangala, Whitefield) with phone numbers and maps
          links, plus the checks to run before you pay.
        </p>
      </div>
    </PageShell>
  );
}
