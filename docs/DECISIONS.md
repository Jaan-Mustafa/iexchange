# Decision Log

Architecture Decision Records (ADRs). Newest first.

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
