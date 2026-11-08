# IExchange — Product Requirements (PRD)

**Status:** Draft · **Version:** 0.1 · **Date:** 2026-10-30
**Owner:** Founder · **Target market:** Bangalore, India

---

## 1. Summary

IExchange is a Bangalore-first marketplace for used Apple products. Dealers and
individuals list devices; buyers discover them through Google and WhatsApp. The
product's job in v1 is **discovery + trust signals + contact intent**, not payments
or logistics.

---

## 2. Problem

Buying a used Apple product in Bangalore is fragmented and risky:

- **Buyers** can't easily compare listings, verify condition, or judge seller
  credibility. Stolen/locked devices, misrepresented battery health, and fake
  accessories are common fears.
- **Dealers** have inventory but weak online reach beyond Instagram DMs and
  classifieds boards that bury them among unrelated goods.
- **OLX/Cashify** serve the category, but Apple-specific attributes (storage,
  battery health, Activation Lock, warranty, bill) are second-class citizens.

---

## 3. Users & personas

| Persona | Description | Primary need |
|---|---|---|
| **Buyer (Arjun)** | 24–35, tech worker, wants a used iPhone upgrade | Trustworthy listing, fair price, fast contact |
| **Individual seller (Meera)** | Upgrading and wants to sell her old device | Post in < 2 min, get real buyers |
| **Dealer (SP Road / Instagram)** | Has 20–200 devices, needs reach | Qualified leads, storefront, low friction |
| **Admin (internal)** | Moderates listings and reports | Fast review, clear history, safe actions |

---

## 4. Goals & success metrics

**Primary goal (v1):** prove buyers and sellers transact through IExchange in one
Bangalore zone.

| Metric | Target (first 60 days) |
|---|---|
| Active listings | ≥ 300 |
| Verified dealers onboarded | ≥ 10 |
| Weekly genuine buyer inquiries (`contact_event`) | ≥ 50 |
| Search → contact conversion | ≥ 8% |
| Report rate per listing | < 2% |
| Time to first contact (median) | < 24h |
| Listing approval time (median) | < 30 min |

North-star (later): **completed deals per week** — tracked via "Mark as sold" and
post-deal feedback.

---

## 5. Non-goals (v1)

- Escrow, in-app payments, or shipping/logistics
- Native mobile apps (responsive web / PWA)
- Automated serial/IMEI verification against Apple
- Multi-city, multi-country, i18n, multi-currency
- In-app chat and offers (v1 uses WhatsApp; chat is phase 2)
- Auction/bidding, ads placement marketplace

---

## 6. Scope — MVP

### 6.1 Must have

| # | Feature | Notes |
|---|---|---|
| M1 | Email + password auth | PBKDF2 hashing, JWT session (cookie or Bearer) |
| M2 | Post a listing (wizard) | Apple category, attributes, 3–10 photos |
| M3 | Listing feed & search | Filters, sort, pagination, URL state |
| M4 | Listing detail page | Gallery, trust badges, seller card, contact |
| M5 | Contact tracking | WhatsApp/call click events |
| M6 | Wishlist | Save/unsave, empty state |
| M7 | Report listing | Reason + notes, admin queue |
| M8 | Admin moderation | Approve/reject listings, handle reports |
| M9 | Verified seller badge | Email verification (later); dealers manual review |
| M10 | SEO pages | SSR listing + category, structured data |
| M11 | Safety tips modal | Before first contact |
| M12 | Dealer storefront | Basic public shop page |

### 6.2 Should have

- Saved searches + email/WhatsApp alerts
- "Mark as sold" + simple outcome capture
- Similar listings / recently viewed
- Price-drop badge

### 6.3 Could have (phase 2+)

- In-app chat + offers
- Escrow / verified payment
- Dealer dashboard with analytics
- Promoted listings

### 6.4 Won't have (v1)

- Native apps, payments, shipping, multi-city

---

## 7. Functional requirements

### 7.1 Accounts
- Sign up / log in with email + password. Passwords are hashed with PBKDF2-SHA256 (100k iterations, Workers cap); sessions are JWTs (HS256, 7 days).
- Roles: `buyer` (default), `seller` (implied by posting), `dealer` (application +
  manual verification), `admin`.
- One email = one account; banned accounts cannot re-register.

### 7.2 Listings
- Required: category, model, condition, storage (devices), price, at least 3 photos,
  city + area.
- Apple-specific fields: colour, battery health %, Activation Lock status, warranty
  (yes/no + until), bill available, box available, accessories included.
- Listing states: `draft → pending_review → active → sold | removed | rejected | expired`.
- Auto-expire after 45 days with a renewal prompt.
- A seller may edit an active listing; material edits (price, condition) return it
  to `pending_review` only if flagged by moderation rules.

### 7.3 Discovery
- Search by model, variant, keyword; autocomplete on model names.
- Filters: model, price, condition, storage, battery health, area, bill/warranty,
  seller type.
- Sort: newest, price ascending, price descending.
- All filter/search state in the URL.

### 7.4 Contact
- v1: WhatsApp deep link + `tel:` call link.
- Phone visibility is opt-in (`users.show_phone`, default off). Sellers set it in
  `/account`; hidden listings expose no contact action until in-app chat ships.
- Public listing data only includes a masked preview (`+91 98••••••11`). The full
  number is returned only by the authenticated contact endpoint, capped at 50
  reveals per user per 24 hours.
- Both channels log a `contact_event` (listing, channel, timestamp, user id).
- Contact is auth-gated; anonymous users see the mask and are routed through login.

### 7.5 Trust & safety
- A verified account is required to post; email verification is a follow-up milestone.
- Safety-tips modal before first contact.
- Report flow with reasons: fake/counterfeit, stolen/locked, wrong category, spam,
  offensive, other.
- Admin can remove, warn, suspend, or ban; all actions logged with reason.
- Prohibited: Activation Lock ON devices, counterfeit accessories, recalled devices.

### 7.6 Admin
- Moderation queue for new and reported listings.
- User/dealer management, verification toggle, suspension.
- Audit log for every action.

---

## 8. Non-functional requirements

| Area | Requirement |
|---|---|
| Performance | LCP < 2.5s on 4G mid-range Android; CLS < 0.1 |
| Availability | 99.5% target (Workers platform) |
| SEO | SSR, canonical URLs, sitemap, structured data |
| Security | httpOnly session cookie + Bearer JWT, password hashing, input validation (Zod), signed uploads |
| Privacy | Strip EXIF GPS from photos; DPDP Act (India) considerations |
| Accessibility | WCAG 2.2 AA, 44px targets, keyboard support |
| Observability | Structured logs, error tracking, funnel analytics |
| Cost | ≤ ~$10/month at MVP scale |

---

## 9. Analytics events (minimum)

- `page_view` (route, referrer)
- `search` (query, filters, result_count)
- `listing_view` (listing_id, seller_type)
- `contact_click` (listing_id, channel: whatsapp|call)
- `listing_created` (category, city, photos_count)
- `listing_status_changed` (from, to, actor)
- `wishlist_toggle` (listing_id, action)
- `report_submitted` (listing_id, reason)
- `safety_modal_shown` / `safety_modal_continue`
- `auth_register` / `auth_login` / `auth_logout`

Funnel: `page_view → search → listing_view → contact_click`.

---

## 10. Assumptions & risks

| Risk | Mitigation |
|---|---|
| Dealers won't list without proven leads | Start with manual onboarding; track and share lead counts |
| Fraud: stolen/locked devices | Activation Lock field + user reports + manual review |
| D1 limits as data grows | Abstract via Drizzle; plan Postgres migration |
| Low liquidity in one zone | Concentrate on Koramangala/HSR/Whitefield first |
| Ad clutter / trust erosion | Curated listings, no third-party ads, strict moderation |
| Regulatory (DPDP, consumer protection) | Minimal PII, clear terms, takedown process |

---

## 11. Release plan

1. **Phase 0 — Validation (weeks 1–3):** manual listings, dealer interviews, landing
   page. Kill criteria live in `docs/ROADMAP.md`.
2. **MVP (weeks 4–8):** M1–M12 above.
3. **Phase 2:** chat/offers, saved searches, dealer dashboards.
4. **Phase 3:** monetization (promoted listings, verified leads, escrow).

---

## 12. Open questions

- WhatsApp Business vs. personal deep links for dealers?
- Do we allow individual sellers in v1, or dealers only?
- Is "Mark as sold" trustworthy enough to use as a deal metric?
- Who performs moderation in the first month (founder vs. part-time)?
