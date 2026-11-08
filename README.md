# IExchange

A Bangalore-first marketplace for used Apple products. Dealers and individuals list
iPhones, MacBooks, iPads and accessories; buyers discover them through SEO and WhatsApp.

Web-first, edge-hosted, low-cost MVP.

**Live:** [https://iexchangehub.com](https://iexchangehub.com) · API: [https://api.iexchangehub.com/health](https://api.iexchangehub.com/health) (see [ADR-007](docs/DECISIONS.md)).

## Stack

| Layer | Choice |
|---|---|
| Frontend | Next.js 15 (App Router, TypeScript) via `@opennextjs/cloudflare` |
| Backend | Hono (TypeScript) on Cloudflare Workers |
| Database | Cloudflare D1 (SQLite) + Drizzle ORM |
| Files | Cloudflare R2 (zero egress) |
| Jobs / realtime | Cloudflare Queues, Durable Objects |
| Hosting | Cloudflare Workers (one paid plan) |

Estimated running cost: **~$5/month**.

## Repository layout

```
apps/web        Next.js frontend (SSR, SEO)
apps/api        Hono API (Workers)
packages/shared Shared types + Zod schemas
docs            Architecture, roadmap, decision log
```

## Docs

- [Architecture](docs/ARCHITECTURE.md)
- [Roadmap](docs/ROADMAP.md)
- [Decision log](docs/DECISIONS.md)

### Design

- [Design principles](docs/Design/DESIGN_PRINCIPLES.md)
- [UI requirements](docs/Design/UI_REQUIREMENTS.md)

### Product

- [PRD](docs/Product/PRD.md)
- [User flows](docs/Product/USER_FLOWS.md)

## Getting started

Prerequisites: Node 20+ and pnpm 9.

One command (installs deps if needed, migrates + seeds local D1, starts both
servers, and stops both on Ctrl+C):

```bash
./dev.sh
```

Or manually:

```bash
pnpm install

# one-time: create and seed the local D1 database
pnpm --filter @iexchange/api db:migrate:local
pnpm --filter @iexchange/api db:seed:local

# run web (:3000) and api (:8787) together
pnpm dev
```

Useful commands:

```bash
pnpm -r typecheck                 # typecheck every package
pnpm --filter @iexchange/web build
pnpm --filter @iexchange/api db:generate   # generate a migration after schema changes
```

> Auth uses email + password with JWT. Set `JWT_SECRET` in `apps/api/.dev.vars`
> for local development (see `.dev.vars.example`) and via
> `wrangler secret put JWT_SECRET` in production. Never commit the real secret.

## Deploy

Both apps run on Cloudflare Workers (paid plan recommended).

```bash
# API (workers + D1 + secrets)
pnpm --filter @iexchange/api exec wrangler d1 migrations apply iexchange-db --remote
pnpm --filter @iexchange/api exec wrangler deploy

# Web (OpenNext)
NEXT_PUBLIC_API_URL=https://api.iexchangehub.com pnpm --filter @iexchange/web run deploy
```

Production bindings live in each app's `wrangler.jsonc`; `JWT_SECRET` is a Worker
secret (`wrangler secret put JWT_SECRET`), never a committed var.

## Status

Deployed on Cloudflare: `iexchangehub.com` (web), `api.iexchangehub.com` (API)
and `media.iexchangehub.com` (R2 photos), D1 schema applied, email/password auth
with JWT working end-to-end. Built: listings API, home, search, listing detail,
dealer storefront, static flows, admin moderation (`/admin`), photo uploads
(draft → upload → submit, server-side WebP re-encode with EXIF removal), contact
privacy (opt-in phone, masked preview, limited reveal), and a seller dashboard
(`/account/listings`: edit, photos, resubmit, mark sold/removed).
Next: email verification + password reset, seed/demo listings.
