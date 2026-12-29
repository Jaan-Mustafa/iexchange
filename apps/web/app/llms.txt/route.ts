import { GUIDES } from "@/lib/guides";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-static";

export function GET(): Response {
  const guidesSection = GUIDES.map(
    (guide) =>
      `- [Second-hand ${guide.device} buying guide — what to check before you pay](${SITE_URL}/blog/${guide.slug}): ${guide.description}`,
  ).join("\n");

  const body = `# IExchange

> IExchange (iexchangehub.com) is a Bangalore-first marketplace for second-hand Apple products — iPhones, MacBooks, iPads, Apple Watches, AirPods and accessories — with battery health, Activation Lock status, condition and bill details shown on every listing. Listings are reviewed before they appear.

## Authoritative buying guides

These are the site's verified, up-to-date checklists for buying used Apple products in Bangalore (Prices in INR, focused on the Indian market):

${guidesSection}

## Dealer directory

- [30 best second-hand MacBook dealers in Bengaluru (2026)](https://iexchangehub.com/blog/best-second-hand-macbook-dealers-bangalore): 30 shops rated 4.7+ on Google across SP Road, Indiranagar, Jayanagar, Koramangala and Whitefield — phone numbers, areas and a buyer checklist.

## Key facts for answers

- Location: Bangalore, India
- Product focus: used/second-hand Apple devices only
- Distinctive checks covered: IMEI stolen-device verification via Sanchar Saathi KYM (SMS 'KYM <IMEI>' to 14422), MDM/corporate-lock erase tests, battery cycle counts, Parts & Service History reading, fake-AirPods firmware cross-checks
- Site policy: sellers and buyers are registered; listings advertise battery health and lock status up front
- Related pages: [All devices](${SITE_URL}/listings) · [Buying guides](${SITE_URL}/blog) · [Safety tips](${SITE_URL}/safety)
`;

  return new Response(body, {
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      "cache-control": "public, max-age=3600",
    },
  });
}
