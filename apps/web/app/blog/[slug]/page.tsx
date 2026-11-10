import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import React, { type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { GuideComments } from "@/components/guide-comments";
import { JsonLd } from "@/components/json-ld";
import { PageShell } from "@/components/page-shell";
import { GUIDES, getGuide } from "@/lib/guides";
import { SITE_URL } from "@/lib/seo";

type Params = Promise<{ slug: string }>;

const URL_PATTERN = /(https?:\/\/[^\s,)]+)/g;

function linkify(text: string): ReactNode {
  const parts = text.split(URL_PATTERN).filter(Boolean);
  return parts.map((part, index) => {
    if (/^https?:\/\//.test(part)) {
      return (
        <a
          key={index}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="text-brand underline underline-offset-2 transition-colors hover:text-brand-hover"
        >
          {part.replace(/^https?:\/\//, "").replace(/\/$/, "")}
        </a>
      );
    }
    return <React.Fragment key={index}>{part}</React.Fragment>;
  });
}

export function generateStaticParams() {
  return GUIDES.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return { title: "Guide not found" };
  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical: `/blog/${guide.slug}` },
    openGraph: {
      title: guide.title,
      description: guide.description,
      url: `${SITE_URL}/blog/${guide.slug}`,
      type: "article",
    },
  };
}

export default async function GuidePage({ params }: { params: Params }) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();

  const updated = new Date(`${guide.updatedAt}T00:00:00`).toLocaleDateString(
    "en-IN",
    { day: "numeric", month: "long", year: "numeric" },
  );

  return (
    <PageShell className="max-w-3xl">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "BlogPosting",
              headline: guide.title,
              description: guide.description,
              url: `${SITE_URL}/blog/${guide.slug}`,
              image: `${SITE_URL}${guide.image}`,
              dateModified: guide.updatedAt,
              datePublished: guide.updatedAt,
              author: { "@id": `${SITE_URL}/#organization` },
              publisher: { "@id": `${SITE_URL}/#organization` },
              mainEntityOfPage: `${SITE_URL}/blog/${guide.slug}`,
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
                  name: `Second-hand ${guide.device}`,
                },
              ],
            },
            {
              "@type": "FAQPage",
              mainEntity: guide.faq.map((item) => ({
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
        <h1 className="h1-type max-w-2xl">{guide.title}</h1>
        <p className="dot-mono mt-2 text-[12px] uppercase tracking-wide text-muted-foreground">
          Updated {updated} · {guide.readTime}
        </p>
        <p className="mt-5 max-w-2xl text-[17px] leading-relaxed">
          {guide.intro}
        </p>

        <div className="mt-10 space-y-10">
          {guide.sections.map((section) => (
            <section key={section.heading} aria-label={section.heading}>
              <h2 className="text-[19px] font-semibold tracking-[-0.01em]">
                {section.heading}
              </h2>
              {section.body?.map((paragraph) => (
                <p
                  key={paragraph}
                  className="mt-3 text-[15px] leading-relaxed text-muted-foreground"
                >
                  {linkify(paragraph)}
                </p>
              ))}
              {section.list ? (
                <ul className="mt-4 space-y-2.5">
                  {section.list.map((item) => (
                    <li
                      key={item}
                      className="flex gap-3 text-[15px] leading-relaxed text-muted-foreground"
                    >
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                      <span>{linkify(item)}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
              {section.code?.map((block) => (
                <div
                  key={block.cmd}
                  className="mt-4 overflow-hidden rounded-[12px] bg-[#0b0b0c]"
                >
                  {block.label ? (
                    <p className="dot-mono px-4 pt-3 text-[11px] font-medium uppercase tracking-wide text-white/45">
                      {block.label}
                    </p>
                  ) : null}
                  <pre className="dot-mono overflow-x-auto p-4 text-[13px] leading-relaxed text-[#e8e8ed]">
                    <code>{block.cmd}</code>
                  </pre>
                  {block.note ? (
                    <p className="border-t border-white/10 px-4 py-3 text-[13px] leading-relaxed text-white/55">
                      {block.note}
                    </p>
                  ) : null}
                </div>
              ))}
              {section.table ? (
                <div className="mt-4 overflow-x-auto rounded-[12px] border border-border/70">
                  <table className="w-full min-w-[560px] text-left text-[13px]">
                    <thead>
                      <tr className="border-b border-border/70 bg-surface">
                        {section.table.headers.map((header, index) => (
                          <th
                            key={header}
                            className={`dot-mono px-3 py-2.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground ${
                              index === 0 ? "w-[28%] sm:w-[30%]" : ""
                            }`}
                          >
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {section.table.rows.map((row) => (
                        <tr
                          key={row[0]}
                          className="border-b border-border/50 last:border-b-0 align-top"
                        >
                          {row.map((cell, cellIndex) => (
                            <td
                              key={cellIndex}
                              className="px-3 py-2.5 text-muted-foreground"
                            >
                              {cellIndex === 0 ? (
                                <span className="font-medium text-foreground">
                                  {cell}
                                </span>
                              ) : (
                                linkify(cell)
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : null}
            </section>
          ))}
        </div>

        <section aria-label="Frequently asked questions" className="grotesk">
          <h2 className="text-[19px] font-semibold tracking-[-0.01em]">
            Frequently asked questions
          </h2>
          <dl className="mt-4 space-y-5">
            {guide.faq.map((item) => (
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

      <Link
        href={`/listings?category=${guide.category}`}
        className="group mt-10 flex items-center justify-between gap-4 rounded-[18px] bg-surface p-5 transition-colors hover:bg-surface-strong/70"
      >
        <span>
          <span className="block text-[15px] font-semibold">
            Browse second-hand {guide.device}s in Bangalore
          </span>
          <span className="mt-0.5 block text-[13px] text-muted-foreground">
            Battery health, lock status and condition shown on every listing.
          </span>
        </span>
        <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
      </Link>

      <GuideComments slug={guide.slug} />
    </PageShell>
  );
}
