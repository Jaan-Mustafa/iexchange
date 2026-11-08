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
