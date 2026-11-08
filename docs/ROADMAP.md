# IExchange — Roadmap

## Phase 0 — Validation (weeks 1–3, before heavy building)

Goal: prove demand exists and dealers will participate. No production build required.

Tasks:
- Interview 10 dealers (SP Road, Instagram resellers, refurb shops)
- Ask: who do you sell through today, and what is broken?
- Build a landing page + 5 shops' listings manually (spreadsheet + WhatsApp)
- Drive 20 real buyers to those listings
- Attempt to charge one shop for a lead

Kill criteria — if not met in 3 weeks, stop or pivot:

- [ ] 5+ shops onboarded
- [ ] 100+ live listings
- [ ] 10+ genuine buyer inquiries per week
- [ ] At least 1 shop willing to pay

## Phase 1 — MVP (weeks 4–8)

- [ ] Monorepo scaffold (Next.js + Hono + Drizzle + D1)
- [x] Email + password auth + JWT session
- [ ] Post a listing (photos to R2, serial, battery health, condition)
- [x] Listing feed + filters (model, price, city, condition)
- [x] Listing detail page with SEO metadata + structured data
- [x] WhatsApp / call contact with tracked click events
- [x] Report listing + admin moderation queue
- [ ] Verified seller badge
- [x] Deploy to Cloudflare Workers

## Phase 2 — Traction

- Saved searches + alerts
- Dealer storefronts and dashboards
- Price intelligence (sold listings)
- Better search (Postgres or Meilisearch if D1 struggles)
- PWA install + push

## Phase 3 — Monetization

- Paid / promoted listings
- Verified-lead fees for dealers
- Escrow + logistics (only if trust is proven as the bottleneck)

## Expansion rule

Do not expand beyond one dense Bangalore zone (Koramangala / HSR / Whitefield)
until the model is repeatable there.
