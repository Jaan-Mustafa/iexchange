# IExchange — Architecture

## What it is

A Bangalore-first marketplace for used Apple products. Two supply channels:

1. **Dealers / shops** — existing inventory, fast fulfillment.
2. **Individuals** — own used devices, long-tail listings, trust story.

Buyers discover listings through Google (SEO) and WhatsApp shares. Money moves
offline in v1; the platform's job is discovery, trust signals, and contact intent.

## Goals (MVP)

- Browse and search listings by model, city, price, condition
- Post a listing in < 2 minutes (photos, serial, battery health)
- Email + password auth + verified seller badge
- Report a listing; admin moderation queue
- SSR listing pages that rank on Google
- Track contact intent (WhatsApp / call clicks)

## Non-goals (v1)

- Native mobile apps (responsive web / PWA only)
- Escrow or in-app payments
- Full chat inbox (use WhatsApp deep links)
- Multi-country, i18n, multi-currency
- Automated serial verification against Apple

## Stack

| Concern | Choice | Notes |
|---|---|---|
| Frontend | Next.js 15 App Router + TypeScript | SSR/ISR for SEO |
| FE hosting | Cloudflare Workers via `@opennextjs/cloudflare` | Pages adapter is legacy for Next.js |
| Backend | Hono | Tiny, Web-standard, Workers-native |
| Validation | Zod + `@hono/zod-validator` | Shared schemas in `packages/shared` |
| DB | Cloudflare D1 (SQLite) | 10GB/db ceiling; migrate to Postgres if needed |
| ORM | Drizzle | First-class D1 support |
| Files | Cloudflare R2 | Zero egress, 10GB free |
| Jobs | Cloudflare Queues (email, moderation) | |
| Realtime | Durable Objects (later, chat) | Not in v1 |
| Auth | Email + password (PBKDF2 via Web Crypto) + JWT (HS256) | No SMS cost; stateless sessions; Bearer token or httpOnly cookie |

## Topology

```
Browser
   │
   ├─► Next.js (Worker)  ── SSR pages, SEO, UI shell
   │        │
   │        └─► Hono API (Worker)  ── typed RPC via `hc`
   │                  │
   │                  ├─► D1 (listings, users, reports)
   │                  └─► R2 (listing photos)
   │
   └─► Cloudflare CDN / WAF (free)
```

Both Workers live on one $5/month Workers Paid plan. Workers↔R2 and D1 traffic
is internal and free.

## Business logic lives in exactly one place

Next.js is a **presentation layer**. All reads/writes and rules belong in the Hono
API. Next.js calls it through Hono RPC (`hc`) so types flow end-to-end without
codegen. No DB calls from React components.

## Data model (draft)

- `users` — id, email, password_hash, phone, name, role (`buyer` | `seller` | `dealer` | `admin`), verified_at
- `dealers` — user_id, shop_name, address, city, lat/lng, verified_at
- `listings` — id, seller_id, title, model, category, condition, price, city,
  lat/lng, description, status (`draft` | `active` | `sold` | `removed`), created_at
- `listing_images` — listing_id, r2_key, sort_order
- `listing_checks` — listing_id, serial, battery_health, activation_lock_free, has_bill
- `favorites` — user_id, listing_id
- `reports` — listing_id, reporter_id, reason, status, notes
- `contact_events` — listing_id, channel (`whatsapp` | `call`), created_at

## Environments

- **Local** — `wrangler dev` with local D1 + R2 emulation, `.dev.vars` for secrets
- **Production** — Cloudflare Workers, D1, R2

Secrets never committed. `.dev.vars` and `.env*` are gitignored.

## Cost

| Item | Monthly |
|---|---|
| Workers Paid (covers FE + API) | $5 |
| D1 | $0 (free tier) |
| R2 | $0 (10GB free) |
| DNS / CDN / WAF | $0 |
| **Total** | **~$5** |

## Known risks

- **D1 limits** — 10GB/db, single writer, no PostGIS. Migrate to Postgres when
  "near me" search or write spikes appear.
- **OpenNext adapter** — extra build/debug surface; not every Next.js feature is
  identical on Workers.
- **Cold-start JVM/Node assumptions do not apply** — stick to Web-standard APIs.
