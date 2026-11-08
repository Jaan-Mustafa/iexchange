## ADR-017 — Polling-based in-app chat with persisted history

**Date:** 2026-11-08
**Status:** Accepted — implemented 2026-11-08 (polling chat, history, reports, admin transcript)

**Implementation note:** reports and the admin transcript are implemented; block-user
remains deferred to v1.1 as agreed. The transport is polling only.

**Context:** IExchange currently has no chat. `/inbox` is a placeholder and the only
contact path is a WhatsApp deep link, so messages and history cannot live on the
platform. Hidden-phone sellers have no contact path (ADR-010), buyers leave the
product immediately, and we cannot moderate or measure conversations. Real-time
WebSockets/Durable Objects are attractive but add cost and operational complexity
before usage is proven.

**Decision:** Ship a **text-only, polling-based in-app chat** with history stored
in D1. Keep WhatsApp/call as secondary options when the seller shares a number.

### 1. Scope (v1)

- Text messages only, max 2,000 characters; no attachments.
- One conversation per listing per buyer (seller is derived from the listing).
- Auth required to read/write; only the buyer and seller can access a thread.
- History persisted; per-thread unread counts; pagination; read markers.
- **Report conversation/message in v1.** Blocking is deferred to v1.1 (see §5).
- No email/push notifications in v1; in-app unread badges only.
- No real-time typing/read receipts; no WebSockets/Durable Objects yet.
- Polling: **5 s** in an open thread, **15 s** on the inbox list, **60 s** for the
  header unread badge; pause when the tab is hidden; backoff on errors.

### 2. Data model (migration `0006`)

`conversations`:

- `id` (text, PK)
- `listingId` FK → listings (cascade)
- `buyerId` FK → users (cascade)
- `sellerId` FK → users (cascade) — copied from listing at creation
- `buyerLastReadAt`, `sellerLastReadAt` (timestamps)
- `lastMessageAt` (timestamp)
- `lastMessagePreview` (text, max 160, internal list display)
- `createdAt`
- unique `(listingId, buyerId)`
- indexes `(buyerId, lastMessageAt)`, `(sellerId, lastMessageAt)`,
  `(buyerId, createdAt)` (new-account conversation limits)

`messages`:

- `id` (text, PK)
- `conversationId` FK → conversations (cascade)
- `senderId` FK → users (cascade)
- `body` (text, 1–2000 chars after trim)
- `clientId` (text, client-generated UUID; unique per conversation for retry
  idempotency)
- `createdAt`
- indexes `(conversationId, createdAt, id)` for reading and
  `(senderId, createdAt)` for rate limiting

`conversation_reports`:

- `id`, `conversationId` FK, `messageId?` FK → messages
- `reporterId` FK → users
- `reason` (reuse report reasons), `notes`, `status` (`open|resolved|dismissed`),
  `createdAt`
- index `(status, createdAt)`

No coordinates, phone numbers, or private profile fields are copied into messages.

### 3. API

All endpoints require `requireUser` and participant authorization.

- `POST /conversations` `{ listingId }` → get-or-create. Reject:
  - own listing (`cannot_message_self`),
  - listing not `active`/`sold` (`listing_unavailable`),
  - banned users (middleware).
  On **create only**, insert a `contact_events` row with channel `chat` for
  conversion tracking. Returns conversation id + listing summary.
- `GET /conversations` → latest conversations, ordered by `lastMessageAt`, each
  with unread count, other participant display name, listing title/price/id and
  last message preview.
- `GET /conversations/unread-count` → `{ unread: number }` for the header badge.
- `GET /conversations/:id/messages?before=<cursor>&after=<cursor>&limit=50` →
  initial load returns the newest 50 (then reversed to ascending); `before` for
  older pages; `after` for polling deltas. Cursors are **opaque base64url values
  of `createdAtMs:id`**; use `(createdAt, id) > cursor` / `< cursor` ordering.
  Response includes `hasMore` and `nextCursor`.
- `POST /conversations/:id/messages` `{ body, clientId }` → insert + update
  conversation **atomically with `db.batch()`**. Retrying the same `clientId`
  returns the existing row instead of duplicating. Server truncates preview to
  160 chars and strips newlines.
- `POST /conversations/:id/read` `{ lastMessageId? }` → set caller's
  `buyerLastReadAt` / `sellerLastReadAt` to now.
- `POST /conversations/:id/report` `{ messageId?, reason, notes? }` → creates a
  `conversation_report`; participant-only; 201.
- **Rate limits:** count `messages` by `senderId` (indexed) — **30/min** and
  **500/day** per user. New accounts (<24 h old): max **10 new conversations/day**
  and **5 messages/minute** to one seller. Return `429 rate_limited`.
- Polling responses are private: `Cache-Control: private, no-store`; never log
  message bodies.

### 4. UI

- `/inbox` (auth required, `noindex`, **robots-disallowed**): conversations with
  avatar initial, other participant, listing title/price, preview, time and
  unread badge. Empty state.
- `/inbox/[id]`: header with listing link + price (show “Removed listing” instead
  of a dead link if unavailable); bubbles aligned by sender; timestamps;
  composer with Enter-to-send / Shift+Enter newline; auto-scroll to newest;
  “Load older”; failed-send retry with the same `clientId`.
- Listing detail: **Message seller** becomes the primary action (auth-gated);
  WhatsApp/call remain visible when the seller shares a phone. Chat is the
  contact path for hidden-phone sellers.
- Header: restore an inbox icon with unread count for authenticated users;
  poll `unread-count` every 60 s (paused when hidden).
- Optimistic send: render pending bubble immediately, reconcile by `clientId`;
  dedupe server responses.
- Remove the current `/inbox` canonical tag; add `robots: { index: false }`,
  disallow `/inbox` in robots and exclude it from the sitemap.

### 5. Safety, moderation and privacy

- Messages are private to the two participants. Admins can only read threads
  attached to a report; a transcript view in `/admin` is part of v1 admin work.
- **Report message/conversation** ships in v1. **Block user** is explicitly
  deferred to v1.1; in the meantime rate limits, reports and admin removal are the
  mitigation. (Risk accepted for MVP; revisit before scale.)
- Do not rely on messages to expose phone/email; users may share them. No
  automated PII scraping.
- Retention: conversations stay while the account exists; account deletion
  cascades conversations/messages. “Delete for me” and message editing are
  follow-ups. No end-to-end encryption in v1.
- `/inbox` and thread URLs are never indexed; no message content in analytics or
  logs.
- DPDP/GDPR/CCPA: participant access/export/delete paths, lawful basis, per-market
  policy (ADR-015).

### 6. Polling and performance

- Intervals: thread 5 s, inbox 15 s, header badge 60 s. Pause on hidden tab;
  backoff 5 → 10 → 30 s on errors.
- Each poll currently costs a `requireUser` D1 lookup, participant check and one
  indexed messages query. Acceptable at MVP. If p95 polling latency exceeds
  ~300 ms or concurrent open threads exceed ~500, move the transport to SSE or
  Durable Objects + WebSockets without changing the data model.
- Unread counts are computed only in the conversations list and the global
  `unread-count` endpoint; never `count(*)` on every thread poll.

### 7. Rollout

1. Migration `0006` + API endpoints, indexes and cursor helpers.
2. Rate limits, `contact_events.channel = chat`, report endpoint.
3. `/inbox` list and thread UI; listing “Message seller”; header unread badge.
4. Polling/visibility/backoff, optimistic sends, unread markers.
5. Indexation cleanup (`noindex`, robots, sitemap).
6. Tests: buyer/seller/stranger/admin authorization, idempotent retries,
   pagination/cursors, empty thread, own listing, banned user, rate limits,
   report access, listing removed state.
7. Deploy API + web.

### 8. Metrics

- Listings with at least one conversation; conversations per listing.
- Messages per conversation, reply rate, median first-response time.
- Contact → chat conversion; chat → phone reveal/WhatsApp.
- Unread/return rate; report rate; rate-limit hits.

**Rationale:** Polling is cheap, reliable and fits the current Workers/D1 stack.
Persisted history fixes the “no history / broken inbox” problem, gives hidden-phone
sellers a contact path, and keeps conversations on-platform for safety and learning.
Real-time is an upgrade, not a prerequisite.

**Consequences:** Polling has a small latency floor and periodic D1 reads.
Moderation and abuse handling become necessary once chat opens. No attachments,
push or blocking in v1; users may still move to WhatsApp if a phone is shared.

**Follow-ups:** block user, attachments (R2), typing/read receipts, email/push
notifications, admin transcript UI, search, delete/export, translations, and
Durable Objects if concurrency requires it.

## ADR-016 — Distance search: opt-in buyer location with 10/25/50/100/250 km radii

**Date:** 2026-11-08
**Status:** Accepted — implemented 2026-11-08 (API, UI, device persistence)

**Implementation note:** the first release geocodes with a curated Bangalore
area-centroid table plus a city-centre fallback, not an external provider. This
avoids an API key/cost and keeps seller locations coarse. Replace with a proper
geocoder when markets expand (ADR-015).

**Context:** Listings currently carry free-text `area` and `city`; the existing
`lat`/`lng` columns are unused. Buyers want to find devices within a travel
distance, but publishing or storing exact seller/buyer coordinates creates
privacy and safety risks. A used-device marketplace also needs distance to be
meaningful: sparse inventory makes a 10 km filter empty, while 250 km may cross
into another city or market.

**Decision:** Add optional distance search with fixed radii **10, 25, 50, 100
and 250 km**, based on **approximate seller area** and **opt-in buyer location**.

### 1. Radius options and defaults

- Radii are fixed per market: `10`, `25`, `50`, `100`, `250` km.
- Default view remains **city/area** (no radius). Radius is an explicit filter.
- Default radius when location is enabled: **25 km**.
- Radius results are scoped to the listing’s market (ADR-015). No cross-country
  or cross-currency radius search.
- Empty results prompt the next radius (10 → 25 → 50 → 100 → 250) and show the
  count at each step.

### 2. Seller location (approximate only)

- Geocode the seller’s **area / neighbourhood**, never a full home address.
- Store on the listing:
  - `lat`, `lng` (REAL, area centroid),
  - `geohash` (coarse index, precision ~5),
  - `locationPrecision` (`area` | `city`),
  - `locationUpdatedAt`.
- Round/jitter the stored point to roughly a **500 m–1 km grid** so the pin does
  not identify a home. Public UI shows **area name and distance**, not a precise
  map pin or coordinates.
- Listings without coordinates stay in city search but are excluded from radius
  results until geocoded.
- Sellers can change area in the listing editor; re-geocode on save.

### 3. Buyer location (opt-in, device-remembered)

- Default: city/area selector, no permission prompt.
- “Use my location” calls the browser geolocation API only after an explicit tap.
  Coordinates are used for the current query; raw values are never sent to D1,
  URLs, canonical tags, analytics or logs.
- **Remember on this device** stores only a coarse point in `localStorage`:
  - `lat` / `lng` rounded to 2 decimals (~1.1 km),
  - `geohash` precision 6 (~1.2 km),
  - `label` (area/city), `radiusKm` (10/25/50/100/250),
  - `savedAt`, `expiresAt` (90 days).
- On return, auto-apply the saved coarse location + radius; show
  “Saved on this device · Change / Clear”. Clearing removes the object.
- If cross-device persistence is requested later, use the optional
  `saved_locations` table in §8 — never raw precise coordinates.
- Permission denied/unavailable → fall back to city/area; show a clear message.
- Do not use IP geolocation as a silent fallback (inaccurate and privacy-hostile).

### 4. API

```
GET /listings?lat=12.9716&lng=77.5946&radiusKm=50&sort=distance
```

- Validate: finite lat −90..90, lng −180..180, `radiusKm` ∈ {10,25,50,100,250}.
- Candidate query: **bounding box** around the buyer, then **Haversine** distance
  filter in the Worker; return `distanceKm` per listing.
- Bounds: `latitudeDelta = radius / 111.32`,
  `longitudeDelta = radius / (111.32 × cos(lat))`; clamp at poles.
- Limit/offset preserved; `sort=distance` requires `lat/lng/radiusKm`.
- Do not log or echo raw buyer coordinates.
- Index: `(market_code, city_id, lat, lng)` initially; add a `geohash` prefix
  index if candidate scans grow. No spatial extension exists in D1.
- Cache nothing user-specific; radius pages/results are `noindex,follow`.

### 5. UI

- Filter bar: **Distance** dropdown/chips `10 / 25 / 50 / 100 / 250 km`.
- When location is active, show “Within 50 km of your location · Change”.
- Cards/detail show `distanceKm` (e.g. “12 km away”) but never seller coordinates.
- Sort options: Newest, Price, **Distance** (only when radius is active).
- Empty state: “No listings within 10 km. Try 25 km.” with one-tap widen.
- Do not auto-prompt on page load; do not block browsing until permission is given.

### 6. SEO / AEO

- Radius results (`?lat=&lng=&radiusKm=`) are **noindex, follow** and canonical
  to the city/category page. Never put coordinates in canonical URLs.
- Indexed pages remain static city/area hubs (ADR-013). Do not generate
  10/25/50/100/250 km doorway pages.
- Distance is a user feature, not a ranking strategy.

### 7. Privacy, safety and law

- Buyer geolocation is personal data under DPDP/GDPR/CCPA: explicit consent,
  purpose limitation, no server-side retention by default, no sharing. A
  remembered location is device-only, expires in 90 days and can be cleared.
- Seller location is approximate; exact home addresses are never collected or
  displayed.
- 100/250 km results may cross city boundaries: label the area/city clearly and
  keep the “meet in person, inspect before paying” guidance. No shipping or
  escrow in v1.
- Provide a way to clear the active location; a denied permission must not reduce
  access to the marketplace.

### 8. Data and backfill

- Migration: `listings.lat REAL`, `lng REAL`, `geohash TEXT`,
  `location_precision TEXT`, `location_updated_at INTEGER`; numeric city
  centroids for fallback.
- Backfill existing listings by geocoding `area + city`; failures remain
  city-only. Never infer a precise point from a listing title.
- Buyer remembered location: no D1 schema by default (browser `localStorage`).
  If cross-device is added later: `saved_locations(id, user_id, market_code,
  geohash5, lat_rounded, lng_rounded, radius_km, consented_at, expires_at)`,
  one row per user, deletable, 90-day expiry, no raw coordinates.
- Global rollout (ADR-015): each market configures its units (km now, miles
  later) and max radius; cross-market radius is disabled.

### 9. Rollout

1. Schema + geocoding/backfill for existing listings.
2. API bounding box + Haversine + tests (edge coordinates, poles, 0 results).
3. UI radius filter, distance sort, clear/change location.
4. Analytics: radius used, zero-result rate by radius, contact rate by distance.
5. Later: map view, pincode/area autocomplete, saved searches; geohash index if
   candidate volume requires it.

### 10. Metrics

- % searches using location; radius distribution (10/25/50/100/250).
- Zero-result rate per radius; widening rate.
- Listing-view → contact conversion by distance band.
- Permission-grant rate and location-clear rate.
- Geocoding failure rate and listings missing coordinates.

**Rationale:** Radii are a buyer convenience and a trust feature, not a data
harvest. Area-level seller coordinates plus an opt-in, coarse,
device-remembered buyer location deliver useful distance filtering without
exposing homes or retaining precise location server-side.

**Consequences:** adds geocoding provider cost/dependency, a migration and
backfill, and radius-aware SEO/indexation rules. Sparse markets will still return
few or no results; the UI must widen gracefully rather than imply inventory that
does not exist.

**Follow-ups:** geohash-based indexing at scale, pincode search, map clustering,
saved radius searches with alerts, mile units per market, and seller-specified
meetup points instead of home-area centroids.

## ADR-015 — Go global: market-based architecture, phased rollout

**Date:** 2026-11-08
**Status:** Accepted — global-capable direction; phased rollout. Bangalore remains the first market.

**Context:** IExchange is currently hard-coded to one market:
`CITIES = ["Bangalore"]`, INR formatting, `+91` phone hints, Bangalore-only copy,
schema `areaServed: Bangalore`, and Bangalore SEO. The product should work
worldwide, but a marketplace needs **local liquidity**. Opening every country at
once would create empty marketplaces and impossible trust/support operations.

**Decision:** Build a **global-capable platform** and launch **one market at a
time**, with each market gated on real supply/demand before the next.

### 1. Market model

Two first-class tables:

- `markets`: `code` (ISO 3166-1 alpha-2), `name`, `currency` (ISO 4217),
  `locale`, `timezone`, `phoneCode`, `domain?`, `enabled`, `launchPhase`.
- `cities`: `marketCode`, `slug`, `name`, `region`, `lat`, `lng`, `enabled`.

Listings/users/dealers gain `marketCode`, `cityId` and `currency`. Remove the
single-city enum/default. All queries, filters, moderation and SEO scope by market.

### 2. URL and SEO strategy

Use country/city subfolders on the existing `.com` domain:

```
/                         global landing / market picker
/in/bangalore/...         India, Bangalore
/in/mumbai/...
/ae/dubai/...
/gb/london/...
```

- No IP-based redirects (crawlers and travellers get wrong markets). Persist a
  market preference in a cookie and show a switcher.
- `hreflang` for each market + `x-default`; self-canonical per market URL.
- Sitemaps split by market; only enabled markets/cities included.
- Country ccTLDs are optional defensive purchases later, not the launch strategy.
- Market pages must contain genuinely local content/data — no translated doorway
  pages. English first; add language paths only when content is properly localized.

### 3. Currency, formatting and devices

- Store money as **integer minor units** (`priceMinor`) + `currency`; never floats.
- Format dates, prices and units with the market locale; keep tabular numerals.
- Phone numbers stored in **E.164**; UI shows the market’s country code.
- Shipping/meetup: Phase 1–2 is **local pickup only per city**. No cross-border
  shipping, no cross-currency transactions.
- Product model/condition vocabulary stays global (Apple lineup), but guides and
  price data localize per market.

### 4. Trust, safety and compliance per market

- Country-specific stolen/locked-device checks (IMEI/serial blacklists), invoice
  and warranty norms, and repair/import variants.
- Per-market moderation policies, language coverage, support hours and escalation;
  appoint a moderator/operator for each enabled market.
- Reviews/ratings only after verified transactions (see ADR-014).
- Legal: GDPR (EU), DPDP (India), CCPA/CPRA (California), consumer-protection and
  marketplace disclosure rules (e.g. EU DSA), tax/VAT/GST, and cookie consent for
  GTM/Analytics. Publish per-market terms/privacy addenda.
- Payments/escrow are **out of scope** until Phase 3; until then buyers pay sellers
  directly, in person, in the local currency.

### 5. Infrastructure

- Current D1 primary (APAC) is acceptable for India. Before launching EU/US,
  benchmark p95 write latency and choose one:
  1. regional D1 per market with read-only aggregation, or
  2. move to Postgres + Hyperdrive with regional read replicas.
- Keep media on R2 + media domain; add per-market cache rules.
- Search: start with D1 FTS/filters scoped by market; external search only when
  volume justifies it.
- Analytics must carry `market`, `city`, `currency`; reporting per market.

### 6. Rollout gates

| Phase | Markets | Gate |
| --- | --- | --- |
| 0 | Bangalore | 5 dealers, 100 active listings, 10 genuine inquiries/week, 1 paying dealer |
| 1 | Mumbai, Delhi NCR, Hyderabad, Pune, Chennai | Same liquidity/trust gate per city |
| 2 | English-speaking international hubs (e.g. Dubai, Singapore, London, Toronto) | Local ops/moderation, legal review, infra latency acceptable |
| 3 | Localized languages, payments/escrow, shipping | Unit economics and trust proven |

Do not enter a new market because traffic exists; enter when we can seed supply
and support transactions safely there.

**Rationale:** “Global” is a product architecture and an expansion sequence, not a
launch switch. Country/city paths preserve SEO equity on one domain, the market
model prevents a Bangalore-only schema, and gates protect focus and trust.

**Consequences:** significant schema/API/UI refactor (market/city/currency), new
legal/ops work, and slower expansion than “open all countries”. Existing Bangalore
data migrates into `market=IN`, `city=Bangalore`, `currency=INR`.

**Follow-ups:** market switcher, per-market terms, localized guides, currency
migration, geo search, KYC/verification, and payments/escrow evaluation.

## ADR-014 — Buyer guides, fraud education, comparisons and verified reviews

**Date:** 2026-11-08
**Status:** Accepted — content/review strategy; implementation pending

**Context:** IExchange needs top-of-funnel traffic beyond “used iPhone Bangalore”.
Buyers research before they transact: model differences, battery health, Activation
Lock, bills, import variants, and fraud risks. Competitors already publish price
tables and FAQs (Budli, Switchkart, Selligo, Bimbay). Comparison and guide queries
are also prime AEO/LLM citation material. User reviews can help trust, but reviews
without verified transactions are easy to fake and legally risky.

**Decision:** Build a **buying-guide and comparison content system**, and only add
user reviews when a transaction can be verified.

### 1. Guide system

Location: `/guides/[slug]` (MDX or typed content in repo initially; CMS later).
Every guide follows one template:

1. Question-shaped H1 + 40–60 word direct answer.
2. Who this is for / quick verdict.
3. Step-by-step checklist (printable-style sections).
4. Fraud/red-flag section specific to the topic.
5. Price factors and current Bangalore ballpark (later per market).
6. 3–6 FAQs with visible answers + `FAQPage` JSON-LD.
7. Author, last-updated date, internal links to live listings and comparisons.

Launch set (10):
- Used iPhone buying checklist
- Used MacBook buying checklist
- Used iPad / Apple Watch / AirPods checklists
- How to check Activation Lock / iCloud status
- Battery health and cycle count explained
- IMEI/serial, repairs and import variants
- Used-device scam and payment-fraud guide
- Safe meetup and inspection guide
- Bill, warranty and AppleCare checks
- How to sell an Apple device (photos, pricing, reset)

Fraud guide must cover: advance payment, fake payment screenshots, UPI/QR
reversal, OTP/courier scams, stolen or Activation-Locked devices, counterfeit
parts/accessories, fake bills, bait-and-switch, overpayment/refund scams, phishing
links, and “ship first” requests. Include what to do and where to report. Add a
clear educational disclaimer; no legal/financial guarantees.

### 2. Comparison pages

`/compare/[a]-vs-[b]` (e.g. `iphone-14-vs-iphone-15`,
`macbook-air-m1-vs-m2`).

- Editorial, data-driven: specs, software support, battery, ports, weight,
  repairability, and **observed asking-price bands** from listings.
- “Who should buy which” verdict, trade-offs, and links to matching live listings.
- No fake ratings or invented benchmark numbers; cite sources and date the data.
- Model pages (`/bangalore/iphones/iphone-14`) link to relevant comparisons.

### 3. Reviews — verified only

Phase 1: **no user ratings**. Editorial comparisons and owner interviews (clearly
labelled, consented) only. Do not emit `Review`/`aggregateRating` schema without
genuine reviews.

Phase 2 (after transactions/verification exist): reviews attach to a **product
model**, not an individual listing, and require one of:
- a verified IExchange transaction (future order/payment), or
- a meetup confirmation code, or
- a manually verified purchase (bill + serial, reviewed by an operator).

Rules: one review per verified purchase; auth + rate limit; moderation queue;
no personal data/phone numbers; seller right of reply; edit window; report abuse;
no incentivised reviews. Only then emit review structured data.

### 4. SEO / AEO and traffic

- Guides target informational queries; comparisons target “X vs Y”; both link to
  money pages and live listings.
- Answer-first sections, tables and checklists are designed for AI Overviews and
  LLM citations; `llms.txt` and JSON-LD should reference the hub.
- Avoid thin AI-generated guides. One human-reviewed guide beats ten generic pages.
- Content is **market-aware**: guides can start global/English, then add local
  price sections and market-specific fraud/legal notes (see ADR-015).
- Measure: organic sessions, scroll depth, clicks to listings, contact events,
  assisted conversions, AI referrals.

### 5. Roadmap

1. Content scaffold + `/guides` hub + 3 guides (iPhone, MacBook, fraud).
2. 6 comparison pages using real listing data.
3. Remaining checklists/model guides.
4. Review verification design + moderation tooling; enable reviews only when
   verification is reliable.

**Consequences:** requires editorial work, fact-checking and regular price/data
refreshes. Reviews are delayed until verification exists — deliberately, to avoid
fake-review liability and spam. Guides can be global, but local price claims must
be market-specific.

**Follow-ups:** CMS, author profiles, guide translations per market, printable
checklists, review moderation console, verified-meetup codes, and comparison data
automation.

## ADR-013 — SEO + AEO strategy for Bangalore used-Apple search

**Date:** 2026-11-08
**Status:** Accepted — strategy approved; implementation pending

**Context:** IExchange depends on organic discovery: buyers search "second hand
iPhone Bangalore", sellers search where to sell, and increasingly both ask AI
assistants (Google AI Overviews, ChatGPT Search, Perplexity, Gemini, Copilot).
The current site has basic page titles/descriptions but **no `sitemap.ts`,
`robots.ts`, canonical URLs, JSON-LD, `llms.txt`, Open Graph image, city/model
landing pages, or answer-first content**. Category pages are query parameters
(`/listings?category=iphones`), which is weaker for ranking and sharing than
path-based pages. Listing pages are server-rendered (good) but contain
user-generated text with no structured data.

AEO (Answer Engine Optimization) is not a separate channel. It is SEO plus:
extractable answers, clear entities/facts, citations, fresh data and crawler
access for AI search.

**Decision:** Run a dual-track SEO + AEO programme focused on **Bangalore
buyer and seller intent**, with unique price/condition data as the moat. Do not
chase broad head terms ("iPhone price") where marketplaces and Apple dominate.

### 1. Technical foundation (Phase 0 — highest priority)

1. **Canonical host:** make `https://iexchangehub.com` canonical; 301
   `www.iexchangehub.com` → apex at Cloudflare. Add `alternates.canonical` to
   every page.
2. **Crawl files:** add `app/robots.ts` (allow public pages; disallow `/admin`,
   `/account`, auth and API) and `app/sitemap.ts` (static pages, category/city/
   model pages, active listings, dealer pages, guides). Add `lastmod`, exclude
   draft/pending/rejected/removed.
3. **JSON-LD (server-rendered):**
   - `Organization` + `WebSite` site-wide (name, URL, logo, sameAs).
   - `BreadcrumbList` on category/model/listing pages.
   - `Product` + `Offer` on listings: `itemCondition: UsedCondition`,
     `priceCurrency: INR`, `availability`, `url`, `seller`, images.
   - `LocalBusiness` on dealer pages.
   - `FAQPage` on guide/money pages with visible matching Q&A.
   - `ItemList` on category/model pages.
   - Never add fake `aggregateRating`/`Review` markup.
4. **Metadata templates:** title ≤60 chars with "Bangalore/Bengaluru", description
   140–160 chars with price/condition/trust hook, canonical, OG/Twitter tags and a
   generated OG image per listing/category.
5. **Indexation rules:** pending/rejected/removed = `noindex`/404/410; sold stays
   indexable with `availability: SoldOut` for 30 days, then canonicalises to the
   model page. Query-filtered listing URLs = `noindex,follow`; page 2+ self-canonical.
6. **Core Web Vitals:** static LCP hero (done), explicit image dimensions, WebP,
   preload the hero, avoid layout shift, keep JS light. Field data matters more
   than lab scores.
7. **AI crawlers:** allow Googlebot, Bingbot, `OAI-SearchBot`, `PerplexityBot`,
   `Claude-SearchBot`; decide training bots separately. Add `/llms.txt` with a
   concise site summary, key page URLs and contact. Keep all important facts in
   server-rendered HTML, never only in client JS.
8. **Image SEO:** alt text `<title> – photo N` (already), descriptive filenames,
   image sitemap, no personal data in photos/EXIF (already stripped).

### 2. Keywords to rank for (validate volumes in Search Console/Keyword Planner)

Volumes are deliberately not invented here; priority is by commercial intent and
current competitor coverage (OLX, Quikr, Budli, Cashify, Swappify, Selligo).

| Priority | Query cluster | Intent | Target page |
| --- | --- | --- | --- |
| P0 | second hand iphone bangalore / used iphone bangalore / buy used iphone bangalore | Buyer, high intent | `/bangalore/iphones` |
| P0 | second hand macbook bangalore / used macbook bangalore | Buyer, high value | `/bangalore/macbooks` |
| P0 | sell used iphone bangalore / sell old iphone bangalore | Seller, lead | `/sell/iphone-bangalore` |
| P0 | sell macbook bangalore / sell used macbook | Seller, high value | `/sell/macbook-bangalore` |
| P1 | second hand ipad bangalore / used apple watch bangalore / used airpods bangalore | Buyer | category hubs |
| P1 | iphone 13 / 14 / 15 second hand price bangalore | Model + price | `/bangalore/iphones/iphone-14` |
| P1 | macbook air m1 / m2 used price bangalore | Model + price | `/bangalore/macbooks/macbook-air-m2` |
| P1 | used iphone under 30000 bangalore / iphone 128gb used bangalore | Budget/config | filtered model pages |
| P1 | best place to buy used iphone bangalore / best place to sell iphone bangalore | Comparison | guide + seller page |
| P2 | how much is a used iphone 14 worth in bangalore | AEO question | model page FAQ |
| P2 | what to check before buying used iphone / macbook | AEO / trust | `/guides/used-iphone-checklist` |
| P2 | how to check activation lock / battery health / imei on iphone | AEO how-to | guides |
| P2 | is it safe to buy a used iphone in bangalore | AEO / trust | `/guides/is-it-safe` |
| P2 | cashify vs olx vs local dealer for selling | Comparison | `/guides/where-to-sell` |
| Brand | IExchange Bangalore / IExchangeHub | Navigational | `/` |

Rules:
- Use **Bangalore** in URLs/titles, include "Bengaluru" naturally in copy.
- Target "used / second hand / pre-owned", **not "refurbished"** unless we offer
  certification/warranty. Do not imply Apple affiliation.
- Do not create pages for keywords we cannot satisfy with real listings/data.

### 3. Page architecture (path-based, not query params)

- `/bangalore` — city hub (categories, live counts, trust, guides).
- `/bangalore/iphones`, `/bangalore/macbooks`, `/bangalore/ipads`,
  `/bangalore/watches`, `/bangalore/airpods`, `/bangalore/accessories`.
- `/bangalore/iphones/iphone-14` — model page: live listings, median asking price,
  condition/battery bands, "what to check", FAQ, related models.
- `/sell/iphone-bangalore`, `/sell/macbook-bangalore` — seller landing pages with
  process, price factors, photo checklist and CTA.
- `/guides/...` — buying checklists, Activation Lock, battery health, warranty/bill,
  selling safety, price depreciation, OLX/Cashify comparison.
- `/dealers/[slug]` — LocalBusiness schema, location, inventory.
- Keep `/listings` as the interactive search; canonical category views to the
  corresponding `/bangalore/...` hub.

**Quality gate:** only index a programmatic model/city page when it has ≥3 live
listings or genuinely unique price data. Below that, show a helpful page but
`noindex,follow`. No doorway pages or city spam.

### 4. AEO content playbook

Every money/guide page starts with:
1. **Question-shaped H1/H2** matching real search language.
2. **40–60 word direct answer** in plain text (what AI assistants can quote).
3. **Price/condition table** with "as of <date>" and sample size.
4. **Checklist bullets** (what to verify, what affects price).
5. **3–6 FAQs** with visible answers and `FAQPage` JSON-LD.
6. **Author/reviewer + last updated** and internal links to live listings.

Unique-data ideas that earn citations:
- Weekly median asking price by model/storage/condition in Bangalore.
- Battery-health discount curve (e.g., price difference 80–84% vs 90%+).
- Activation Lock / bill / warranty impact on asking price.
- "Days to sell" if contact-event data allows (later).

Entity consistency: one brand name (IExchange), one URL, consistent description,
logo and sameAs links; dealer pages use real names/areas only.

### 5. 90-day execution plan

| Phase | Work | Outcome |
| --- | --- | --- |
| 0 (1–2 days) | robots, sitemap, canonicals, www→apex, JSON-LD, OG images, llms.txt, GSC/Bing verification | Crawlable, valid rich results |
| 1 (3–5 days) | Bangalore category hubs + 6 model pages (≥3 listings gate), breadcrumbs, internal links | Money pages indexed |
| 2 (1 week) | 4 seller pages + 6 guides (checklists, safety, selling, comparisons) | AEO + seller leads |
| 3 (ongoing) | Weekly price-index refresh, more model pages, link outreach (local dealers/Reddit/forums), content pruning | Rankings + citations |

### 6. Measurement

- **Search:** Search Console + Bing Webmaster — indexed pages, impressions, CTR,
  average position, queries per money page.
- **AEO:** AI referral sessions (`chatgpt.com`, `perplexity.ai`, `gemini.google.com`,
  `copilot.microsoft.com`), brand mention/citation checks, AI Overview presence.
- **Business:** organic `contact_event`s, seller registrations/listings created,
  contact→conversation conversion; segment by landing page.
- **Quality:** Core Web Vitals, crawl errors, structured-data errors, thin-page
  count, duplicate canonical count.
- Review monthly; refresh or prune pages with no impressions after 90 days.

### 7. Guardrails / risks

- Thin or duplicate programmatic pages → noindex until threshold.
- Moderation states must not leak: pending/rejected/removed are not indexable.
- User photos can contain personal data; never use them as hero/social images and
  keep EXIF stripping.
- No fake reviews/ratings, no "certified refurbished" claims, no Apple branding.
- AI crawler policy: allow search/citation bots; decide training bots separately.
- Google limits FAQ rich results, but visible Q&A still feeds AI answers.
- Keep facts fresh: stale price tables damage trust and citations.

**Rationale:** IExchange cannot out-authority OLX or Apple on head terms, but it can
win specific Bangalore + Apple + condition/price queries with real inventory and
unique local price data. Structured, answer-first pages serve both classic search
and AI answer engines with one content investment.

**Consequences:** Requires ongoing content and data work, not just code. Some
programmatic pages will stay noindexed until inventory grows. Canonical/redirect
rules must be enforced as the catalogue scales.

**Follow-ups:** price-history table, saved-search landing pages, dealer directory,
comparison pages (OLX/Cashify/IExchange), image sitemap, automated sitemap
regeneration on listing status changes, and a lightweight CMS for guides.

## ADR-012 — Visual direction: quiet premium, photo-first (Apple-inspired)

**Date:** 2026-11-08
**Status:** Accepted — implemented 2026-11-08 (tokens, header/footer, home, listings, detail, forms, admin)

**Amendment (2026-11-08):** The home hero and the main marketplace page title
(`/listings`) use Apple Store's festive title treatment: Geist 600 at
48–80px, tracking -0.015em, with `linear-gradient(to right, #d80084, #ff8f66)`
clipped to the text. This is an explicit exception to the "no gradient text" rule;
it stays limited to large primary titles, never body copy, badges or buttons.

**Amendment 2 (2026-11-08):** remove the blue UI accent entirely. Primary actions
and links use ink (`#1d1d1f`), primary buttons are black pills, secondary actions
are white outlined pills, and `brand-soft` is neutral surface gray. The pink→orange
title gradient is the only chromatic accent on the site.

**Context:** The current UI reads as templated "AI design": one blue accent, identical
bordered/rounded cards on every section, icon-in-badge everywhere, uniform 4:3 media
boxes, weak type hierarchy, and no distinctive photographic or typographic moment.
The reference is Apple's India Store and Retail pages
(https://www.apple.com/in/store, https://www.apple.com/in/retail/): product imagery
is the hero, chrome recedes, typography is confident, and grouping comes from space
and scale rather than borders.

Apple is a reference for *principles*, not a template to clone. IExchange is a
peer-to-peer used-device marketplace, so prices, condition, trust and contact must
stay more utilitarian than Apple's.

**Decision:** Adopt a **quiet premium, photo-first** language with these rules.

### Principles

1. **The product is the hero; the interface recedes.** Real device photography leads
   every page. UI is black, white, graphite and one accent.
2. **One type family, strong scale.** Keep Geist Sans (do not use SF Pro; Apple
   restricts its web use). Display weight 600, tight tracking, sentence case.
3. **Space before borders.** No card outlines or drop shadows by default. Group with
   whitespace, background surfaces and dividers; use borders only for inputs and
   data tables.
4. **Few components, larger and quieter.** No icon in every badge, no badge soup,
   no boxed section for every paragraph. Maximum two badges per listing card.
5. **One bold moment per page.** A full-bleed photo/headline hero on home; a dominant
   gallery on listing detail. Everything else stays calm.
6. **Motion is rare.** 200–400 ms ease-out for hero/gallery and menu transitions;
   no fade-in on every section; respect `prefers-reduced-motion`.
7. **Words do real work.** Short, specific, confident copy. No emoji, no
   "elevate/unlock/seamless", no decorative all-caps eyebrows.
8. **Marketplace clarity wins.** Price, condition, battery health and location stay
   scannable at a glance; premium styling never hides decision data.

### Tokens

Colors:

| Token | Value | Use |
| --- | --- | --- |
| ink | `#1d1d1f` | Primary text |
| ink-muted | `#6e6e73` | Secondary text |
| surface | `#f5f5f7` | Quiet backgrounds, image beds |
| line | `#d2d2d7` | Inputs, dividers |
| accent | `#0071e3` | Primary action, active link |
| accent-hover | `#0077ed` | Hover/pressed |
| inverse | `#ffffff` | Text on dark sections |
| dark | `#000000` | One dark band per page max |
| success / warning / danger | keep existing | Status only, never decoration |

Typography (Geist Sans):

| Role | Size / line-height / tracking | Weight |
| --- | --- | --- |
| Display | `clamp(2.5rem, 6vw, 4.5rem)` / 1.05 / -0.03em | 600 |
| H1 | `clamp(2rem, 4vw, 2.75rem)` / 1.1 / -0.02em | 600 |
| H2 | `1.75rem` / 1.15 / -0.01em | 600 |
| H3 | `1.25rem` / 1.25 | 600 |
| Body | `1.0625rem` / 1.47 | 400 |
| Small | `0.875rem` / 1.45 | 400 |
| Micro | `0.75rem` / 1.4 | 500 |
| Price | body size, `font-variant-numeric: tabular-nums` | 600 |

Spacing and shape:

- 4 px base scale; section rhythm 80–120 px desktop, 48–64 px mobile.
- Container: 1200 px wide, 980 px for editorial copy, 720 px for forms.
- Radii: media/cards 18 px; small controls 12 px; primary CTA pill (`9999px`).
- Buttons: 44 px min height; primary filled accent; secondary tonal (`surface`);
  tertiary text link with chevron. No gradients.
- Header: 48 px translucent blur over content; thin search pill; no heavy shadow.
- Shadows: none, except floating menus/lightbox.

### Page application

- **Home:** full-bleed hero with one real photo, one headline, one primary action and
  the search field. Then a quiet category row, featured listings (photo-first), and
  one dark trust band. No gradient text, no stats strip as the hero.
- **Listings:** sticky filter bar on `surface`; borderless grid; media radius 18 px;
  price first, title second, two badges maximum; whitespace between cards instead of
  card borders.
- **Listing detail:** gallery dominant (large image + thumbnails); sticky right rail
  for price and contact; specs as quiet rows separated by `line`, not nested boxes;
  reports/safety as small text links.
- **Post / account:** single column (720 px); sections separated by spacing and
  hairlines; inputs 1 px `line`, 12 px radius, clear focus ring.
- **Admin:** same tokens, denser (14 px body), functional and undecorated; no hero,
  no marketing treatment.
- **Footer:** grouped columns, 12 px type, generous vertical padding.

### Component rules

- **Listing card:** image-first, 4:3, `object-cover`, no border; price and title
  below; badges reserved for condition and "unlocked".
- **Images:** never use stock or AI-generated device photos. If a listing has no
  photo, use a neutral typographic tile (device name on `surface`), not an icon box.
- **Empty states:** one short sentence + one action; no illustrations.
- **Badges:** semantic only; never use a badge as a decorative label.

### Avoid (the "AI slop" tells)

- Gradient hero backgrounds or gradient text; purple-blue AI gradients.
- Identical rounded cards for every section, each with an icon and a tracked-out
  eyebrow label.
- Icon inside every badge; emoji in headings; "01 / 02 / 03" on non-sequential content.
- Arrows on every link; fade-in animation on every section.
- Stock photography of generic offices/people; device mockups floating in space.

### Accessibility and trust

- WCAG AA contrast for text and controls; visible 2 px focus ring.
- 44 px minimum touch targets; reduced-motion support.
- Alt text generated as `<title> – photo N`; masked phone and trust cues stay visible.
- No Apple logo, SF Pro type, product names used as branding, or copy implying
  affiliation with Apple.

### Rollout

1. Update tokens in `app/globals.css` and shared UI primitives (button, badge, input).
2. Redesign home, listing card and listing detail; screenshot review at 390/768/1440.
3. Apply to post/account, then admin; remove superseded boxed styles.
4. Delete unused decorative components; audit icon usage and badge count per card.

**Consequences:** requires real listing photography and better listing copy; some
current borders/badges/shadows will disappear; admin becomes plainer; no functional
or SEO change. Premium restraint must not reduce price/condition scannability.

**Follow-ups:** photography guidelines for dealers, icon set audit (one family, one
weight), a small motion spec, and a component gallery/Storybook if the UI grows.

**References:** Apple Store India (https://www.apple.com/in/store) and Apple Retail
India (https://www.apple.com/in/retail/) — reviewed 2026-11-08.

## ADR-011 — Google sign-in (OAuth 2.0, linked by verified email)

**Date:** 2026-11-08
**Status:** Accepted — implemented (2026-11-08)

**Context:** Contacting a seller requires an account, so sign-up friction directly
hurts the main conversion path. Email/password needs verification and password
reset work, and Google accounts are already verified.

**Decision:**

1. **Google as an additional sign-in method**, not a replacement. Email/password
   stays for existing users and fallback.
2. **Authorization code flow with PKCE** and a random `state` stored in a
   short-lived httpOnly cookie. Client secret lives only in Worker secrets.
3. **Callback validates** issuer, audience, expiry, `email_verified`, `sub` and
   email before linking. Linking an existing email/password account to a Google
   `sub` only happens when Google marks the email verified; Google sign-in also
   sets `verified_at` if it was missing.
4. **No cross-domain cookie session.** The callback mints a 2-minute signed
   exchange code and redirects to `https://iexchangehub.com/login/google#code=…`
   (URL fragment, so it is not sent to servers or logs). The web app exchanges it
   at `POST /auth/google/exchange` for the normal 7-day JWT.
5. **Banned accounts** are rejected (`account_suspended`). New accounts get
   `role = buyer` and no password hash.
6. `/privacy` documents data use, including Google sign-in, and is referenced on
   the OAuth consent screen.

**Rationale:** Fewer steps for most buyers, verified identity from Google, no
email-provider dependency for these users, and no client secret exposure. The
fragment exchange avoids putting a reusable session token in query strings.

**Consequences:** Adds `users.google_id` (unique, nullable) and a Google Cloud
OAuth client dependency. The exchange code is short-lived but not single-use
(no server-side nonce store yet). Password reset is still needed for email-only
accounts.

**Follow-ups:** one-time exchange codes in D1/KV, Google One Tap, disconnect-Google
setting, and enforcing a single canonical email per identity.

## ADR-010 — Contact privacy: opt-in phone, masked preview, limited reveal

**Date:** 2026-11-08
**Status:** Accepted — implemented in `apps/api` and the web app (2026-11-08)

**Context:** Listing detail exposed `users.phone` to anyone, which lets scraper bots
harvest seller numbers and gives sellers no control. Many accounts (email/password
sign-up) have no phone at all, and seed/legacy listings could show a number the
seller never agreed to publish.

**Decision:**

1. **Opt-in only.** `users.phone` stays optional and `users.show_phone` defaults to
   `false`. Sellers manage both in `/account` (name, phone, "show my number"). No
   flow forces a phone number, including listing submission.
2. **Never send the full number in public listing data.** `GET /listings/:id`
   returns `seller.phone: null`, `seller.phoneVisible`, and, when visible, a masked
   preview (`+91 98••••••11`). This applies to anonymous and signed-in visitors.
3. **Reveal on explicit contact.** `POST /listings/:id/contact` requires a signed-in
   user, requires the listing to be `active`, seller `show_phone` on and a phone set,
   then records the `contact_event` and returns the full number. Anonymous callers
   get `401 sign_in_required`; hidden sellers get `409 contact_unavailable`.
4. **Daily limit.** A user may reveal at most **50** contact numbers per rolling 24
   hours (`contact_events`); beyond that the API returns `429 contact_limit_reached`.
   This caps logged-in scraping while keeping normal browsing unaffected.
5. **Hidden means no direct contact.** Contact buttons are disabled and the listing
   shows "seller has not shared contact details". In-app chat/offers (phase 2) will
   become the fallback.
6. **Admins still see the full number** in the moderation API (`/admin/listings/:id`).

**Rationale:** Sellers control their own exposure; a masked preview preserves trust
and conversion intent; requiring an account plus a daily cap raises the cost of
scraping without adding a paid relay. The number is only revealed in response to a
deliberate contact action, so views are measurable leads.

**Consequences:** Contact now requires an account (friction on the main conversion
path). Listings from sellers who hide their number cannot be contacted until chat
ships. Masked previews are not secret — they intentionally show country code and
last digits.

**Follow-ups:** contact-request form or in-app chat for hidden sellers, per-listing
visibility override, relay/masked calling via a telephony provider, and tuning the
daily limit once real lead volume is known.

# Decision Log

## ADR-009 — Listing photos: draft-first upload, Worker re-encode, R2 + media subdomain

**Date:** 2026-11-08
**Status:** Accepted — implemented in `apps/api` and the `/post` wizard (2026-11-08)

**Implementation note:** shipped with `Cache-Control: public, max-age=3600` instead
of the 1-year `immutable` below. Cloudflare's edge cache kept deleted/rejected
photos for the full TTL (verified), which defeats the deletion requirement; edge
cache purge is a follow-up. `media.iexchangehub.com` is bound to `iexchange-media`
with an API `GET /media/*` fallback for local development.

**Context:** `listing_images` (`r2_key`, `sort_order`) and the `BUCKET` binding exist,
but there is no upload or read path, so listings are text-only. Today
`POST /listings` immediately creates a `pending_review` listing and the web form
sends `imageKeys: []`, which would fill the review queue with photo-less listings.
`GET /listings/:id` also returns listings of any status to anyone (fixed by the
visibility rule in ADR-008).

**Decision:**

1. **Draft-first lifecycle.** `POST /listings` creates a `draft` (never public).
   Photos are uploaded while the listing is a draft, then
   `POST /listings/:id/submit` validates required fields (and at least one photo)
   and moves it to `pending_review`. The web wizard performs
   create → upload → submit in one session.
2. **Upload through the API Worker** (no direct browser → R2, no R2 credentials in
   the browser): `POST /listings/:id/images`, `multipart/form-data`, one file per
   request. Auth required; only the listing's seller (or an admin) may upload; the
   listing must be `draft`, `pending_review` or `rejected`.
3. **Server-side re-encode** with a WASM image codec (e.g. `@cf-wasm/photon`):
   validate magic bytes (not just `Content-Type`), decode, then emit
   - full: longest edge **1600 px**, WebP
   - thumbnail: longest edge **400 px**, WebP
   Re-encoding also **strips EXIF/GPS** — seller photos otherwise leak home
   locations. Limits: **8 images per listing**, **5 MB per input file**,
   **50 MB per listing**.
4. **Storage.** Two objects per image:
   `listings/<listingId>/<imageId>.webp` and
   `listings/<listingId>/<imageId>-thumb.webp`, `Cache-Control: public,
   max-age=31536000, immutable`. D1 stores the base `r2_key` and `sort_order`
   (first = cover); thumbnail URLs are derived from the base key.
5. **Manage via dedicated endpoints.** `DELETE /listings/:id/images/:imageId` and
   `PATCH /listings/:id/images/order`. **Remove `imageKeys` from the generic
   `PATCH /listings/:id`** — it currently lets a seller attach arbitrary keys
   (including another listing's), and no ownership check exists.
6. **Serving.** Bind the R2 custom domain **`media.iexchangehub.com`** to the
   `iexchange-media` bucket (public read). Delete the objects when an image is
   removed, a listing is rejected/removed/deleted, or a draft is abandoned, so
   non-public listings never keep public photo URLs.
7. **Abuse and cleanup.** Per-user upload rate limit (D1 fixed window, e.g. 60
   uploads/hour) and a daily Cron Worker that deletes drafts older than 7 days and
   R2 objects with no DB row.
8. Photos are reviewed with the listing in the admin queue (ADR-008).

**Amendment (2026-11-08):** active listings can also upload, delete and reorder
photos (live edits, matching the active-listing edit rule in ADR-008); sold and
removed listings remain locked.

**Rationale:** Draft-first prevents phantom queue entries. Server re-encode fixes
EXIF privacy, gives thumbnails (grid cards no longer download 1600 px images) and
trustworthy image dimensions, and keeps credentials server-side. A dedicated media
domain gives zero-egress, cache-friendly URLs independent of the app origin.
`next/image` stays `unoptimized`; listing photos are plain `<img>` with explicit
width/height and generated alt text (`"<title> – photo N"`).

**Consequences:**

- Adds a WASM dependency (~1–2 MB, within the 10 MB paid Worker limit) and CPU time
  per upload; acceptable at MVP volume.
- `POST /listings` now returns a draft; the web form must call upload and submit.
- App UI needs thumbnail URLs and upload progress; 2 objects per image to store.
- The R2 custom domain must be provisioned and its certificate issued before launch.
- HEIC uploads depend on browser decoding; the picker should request JPEG/PNG/WebP
  and fall back gracefully on iOS.

**Follow-ups:** drag-and-drop reorder, per-image alt text, cover-photo control,
admin "remove photo", Cloudflare Images if transforms/watermarking are needed.

## ADR-008 — Admin moderation portal at /admin (DB-checked roles)

**Date:** 2026-11-08
**Status:** Accepted — implemented and live at https://iexchangehub.com/admin (2026-11-08)

**Context:** Every new listing defaults to `pending_review`, but there is no way to
approve it, so the marketplace cannot publish real content. Moderation is also the
v1 trust mechanism: fake, counterfeit or stolen-device listings must be filtered
before they appear in search. `GET /listings/:id` currently exposes non-active
listings publicly.

**Decision:** Build a role-gated admin area inside the existing Next.js app.

- Route: **`/admin`**, server-rendered with `export const dynamic =
  "force-dynamic"`, `robots: { index: false }`, and no public navigation link.
- **Authorization:** `requireAdmin` verifies the JWT, then re-reads
  `users.role` from D1 (single indexed lookup) instead of trusting the `role`
  claim — the claim is stale after promotion. 401 unauthenticated, 403 not admin.
  Promotions take effect immediately, no re-login required.
- **Bootstrap runbook** (first admin): register normally, then
  `wrangler d1 execute iexchange-db --remote --command "UPDATE users SET role='admin' WHERE email='<email>'"`.
  Document this in the README; no self-serve promotion endpoint.
- **API:**
  - `GET /admin/listings?status=pending_review|active|rejected&page=…`
  - `GET /admin/listings/:id` (full record + photos, any status)
  - `PATCH /admin/listings/:id` with `{ action: "approve" | "reject", reason? }`
  - `GET /admin/reports?status=open` and `PATCH /admin/reports/:id`
    (`resolve` | `dismiss`) — included in v1 so reports are not ignored
  - `GET /admin/stats` (counts: pending, active, open reports)
- **State machine** (enforced server-side):
  `pending_review → active | rejected`;
  `rejected → pending_review` (seller edits and resubmits);
  `active → sold | removed`.
  Reject requires a reason (≤500 chars), stored in `rejection_reason` and cleared
  on resubmit. Any decision sets `moderated_by`, `moderated_at`, `updated_at`.
- **Public visibility rule:** `GET /listings/:id` returns `active`/`sold` to
  everyone; `draft`, `pending_review`, `rejected` and `removed` only to the owning
  seller or an admin (404 for everyone else, to avoid ID probing). Listing search
  stays `active`-only. Sellers get `GET /me/listings` (all statuses) so drafts and
  rejections are actionable, and the detail page shows `rejection_reason` to the
  owner.
- **Admin UI:** pending queue by default (20/page); row shows cover photo, title,
  model, price, area, seller, age; actions Approve / Reject (reason required);
  tabs for Active, Rejected and open Reports; approved listings appear in search
  on the next revalidation (~30 s).
- **Policy:** **all** listings are reviewed in v1, dealers included. Trusted-dealer
  auto-approval is a later option.
- **Hardening:** rate-limit `/auth/*`, uploads and admin mutations (D1 fixed-window
  counter or a Cloudflare rule); admin mutations use the Bearer token (no
  cookie-only admin actions).

**Rationale:** A separate admin app doubles the deploy surface for no benefit at
this scale, and one codebase keeps auth/types shared. DB-checked roles avoid the
stale-JWT trap. A single reviewer can handle 10–20 listings/day; capacity comes
from more admin users, not new infrastructure. Deleting rejected/removed photo
objects (ADR-009) keeps non-public listings out of the media domain.

**Consequences:**

- One extra D1 read per admin request.
- New columns (`moderated_by` FK → users `ON DELETE SET NULL`, `moderated_at`,
  `rejection_reason`) and a migration.
- Sellers need a "My listings" surface and a resubmit path; rejected-seller
  notification email is a follow-up.
- Reports moderation ships in v1 (small) rather than being deferred.
- Admin pages must stay dynamic and unindexed; no caching of the queue.

**Follow-up (2026-11-08):** sellers can now edit **active** listings — title,
price, description and photos update live, without re-review, per owner request.
Sold and removed listings remain locked. A moderation audit/diff view is a
follow-up so admins can see what changed after approval.

**Follow-ups:** email notifications on approve/reject, `moderation_events` audit
table if requirements grow, second reviewer seat, abuse metrics (approval rate,
time-to-review).

## ADR-007 — Preferred brand & domain: IExchangeHub.com

**Date:** 2026-11-08
**Status:** Accepted — purchased and live at https://iexchangehub.com (2026-11-08)

**Decision:** The product's preferred brand and primary domain is
**IExchangeHub.com**. Register **IExchangeHub.in** as a defensive/local domain and
point it at the same site.

**Rationale:**
- Keeps the working name "IExchange" used throughout the codebase and docs.
- "Hub" signals a marketplace/meet-point for deals without implying Apple
  authorization.
- `.com` is the most trusted global TLD; `.in` covers local trust and typo
  protection.

**Availability check (DNS-level, 2026-11-08):** both `iexchangehub.com` and
`iexchangehub.in` appear unregistered. Confirm at a registrar before relying on
this; DNS absence is not proof of availability.

**Risks / notes:**
- "IEX" overlaps with Indian Energy Exchange; if the brand grows, get a trademark
  search and consider a distinct mark.
- The "i" prefix is Apple-adjacent; do not use Apple product names in the mark or
  imply Apple endorsement.
- Renaming package scopes (`@iexchange/*`), UI copy and social handles is a
  separate task; the code keeps `iexchange` internally for now.

**Follow-ups:**
1. Buy `iexchangehub.com` + `iexchangehub.in`, enable auto-renew and registrar lock.
2. Add both to Cloudflare DNS.
3. Grab matching Instagram/WhatsApp/X handles.
4. Trademark search (India, class 35) before significant brand spend.

## ADR-006 — Email + password auth with JWT (supersedes phone OTP)

**Date:** 2026-10-30
**Status:** Accepted · supersedes the phone-OTP approach in PRD v0.1

**Context:** The initial plan used phone OTP via an SMS provider (MSG91/Twilio).
SMS adds per-message cost, provider setup, and fraud/abuse risk, and it blocks
development until credentials exist.

**Decision:** Email + password authentication with JWT sessions.

- Passwords hashed with **PBKDF2-SHA256**, **100,000 iterations** (Cloudflare
  Workers Web Crypto rejects anything above 100k), 16-byte random salt, stored as
  `pbkdf2$<iterations>$<salt>$<hash>`.
- Sessions are **JWTs (HS256, 7-day expiry)** signed with `JWT_SECRET`.
- The API accepts `Authorization: Bearer <token>` and also sets an httpOnly
  `iexchange_session` cookie for same-origin deployments.
- Phone numbers remain a listing/contact attribute (WhatsApp), not an identity.

**Rationale:**
- No SMS cost or provider dependency; works worldwide.
- Stateless JWT fits Cloudflare Workers (no session store needed).
- Web Crypto PBKDF2 is native on Workers; no native bcrypt dependency.

**Consequences:**
- We still need email verification and password reset before launch.
- The scaffold stores the JWT in `localStorage`. Move it to an httpOnly cookie
  via a Next.js BFF (or same-origin API) before production to reduce XSS risk.
- `JWT_SECRET` must be provisioned with `wrangler secret put`, never committed.

## ADR-001 — Hono on Cloudflare Workers for the backend

**Date:** 2026-10-29
**Status:** Accepted

**Context:** Backend needs to be cheap to run, fast to deploy, and fit a solo/small
team. Candidates: Hono on Workers, Next.js full-stack, Spring Boot, Rust (Axum).

**Decision:** Hono on Cloudflare Workers.

**Rationale:**
- Workers is the cheapest hosting tier (~$5/mo, zero egress on R2).
- Hono is Workers-native, tiny, and Web-standard, with end-to-end typed RPC.
- Splitting FE/BE keeps business logic out of React and leaves room for a future
  mobile app or dealer portal.

**Consequences:**
- No JVM/Node runtime assumptions; no Spring Boot, no Axum.
- We must assemble auth, admin, and moderation ourselves.
- D1 is SQLite: 10GB ceiling, single writer, no PostGIS.

## ADR-002 — Next.js for frontend, deployed to Workers

**Date:** 2026-10-29
**Status:** Accepted

**Context:** SEO is the primary acquisition channel; listings must be server-rendered.

**Decision:** Next.js 15 App Router deployed via `@opennextjs/cloudflare` to Workers.

**Rationale:** SSR/ISR is required for Google indexing. The `next-on-pages` adapter
is legacy; Workers is the supported path.

**Consequences:** Adapter-specific build/debug surface; avoid Node-only APIs.

## ADR-003 — Cloudflare D1 + Drizzle for persistence

**Date:** 2026-10-29
**Status:** Accepted

**Decision:** D1 (SQLite) with Drizzle ORM.

**Rationale:** Zero ops, free tier, integrated with Workers, typed schema.

**Consequences:** Revisit when "near me" geo search or write concurrency matters —
likely a Postgres migration.

## ADR-004 — Web-first, no native apps

**Date:** 2026-10-29
**Status:** Accepted

**Decision:** Responsive web / PWA only for v1.

**Rationale:** Shareable listing links and SEO are the growth engine; app-store
friction and review cycles slow iteration. Native apps only after traction.

## ADR-005 — Bangalore-first, contact-only transactions

**Date:** 2026-10-29
**Status:** Accepted

**Decision:** Launch in one dense Bangalore zone. v1 is contact-only (WhatsApp/call);
no escrow or in-app payments.

**Rationale:** Marketplaces are local liquidity problems. Escrow is expensive and
premature until trust is proven to be the bottleneck.
