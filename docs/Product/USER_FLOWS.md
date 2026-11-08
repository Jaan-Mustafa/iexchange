# IExchange — User Flows

Actors: **Visitor**, **Buyer** (authed), **Seller** (individual), **Dealer**, **Admin**.

Flow index:

| ID | Flow | Phase |
|---|---|---|
| F1 | First visit → browse | v1 |
| F2 | Search & filter | v1 |
| F3 | Listing detail → contact (WhatsApp/call) | v1 |
| F4 | Auth — email + password | v1 |
| F5 | Post a listing (individual) | v1 |
| F6 | Dealer onboarding & storefront | v1 |
| F7 | Wishlist | v1 |
| F8 | Report a listing | v1 |
| F9 | Admin moderation | v1 |
| F10 | Chat & offer | v1.5 |
| F11 | Safety tips | v1 |
| F12 | Notifications | v1 |

---

## F1 — First visit → browse

```mermaid
flowchart LR
  A[Land on /] --> B{Location = Bangalore?}
  B -- no --> C[Prompt area picker]
  B -- yes --> D[Home: categories + fresh listings]
  C --> D
  D --> E[Tap category tile]
  E --> F[Category results page]
  F --> G[Tap listing card]
  G --> H[Listing detail]
```

**Steps**
1. Visitor lands on `/`. Default city is Bangalore; unknown locations show a soft
   area prompt (not a blocking modal).
2. Home shows categories, trust banner and fresh listings.
3. Visitor picks a category or searches.
4. Visitor opens a listing.

**Edge cases**
- No listings in area → empty state with "Be the first to post".
- Slow network → skeleton grid, header already rendered.
- Location denied → default Bangalore, manual area picker available.

---

## F2 — Search & filter

```mermaid
flowchart TD
  A[Focus search] --> B[Type query]
  B --> C[Autocomplete suggestions]
  C --> D[Submit]
  D --> E[Results with URL state]
  E --> F[Open filters]
  F --> G[Apply filters]
  G --> H{Results?}
  H -- yes --> I[Updated grid + chips]
  H -- no --> J[Zero-state + clear filters]
```

**Steps**
1. Search field suggests models (iPhone 15, MacBook Air M2, AirPods Pro).
2. Submit → results page with `?q=` in URL.
3. Filters (model, price, condition, storage, battery, area, bill/warranty, seller
   type) update the URL and the grid without reload.
4. Active filters render as removable chips.
5. Sort by newest / price low→high / price high→low.

**Edge cases**
- Zero results → suggestions + one-tap clear.
- Deep-linked filter URL with invalid values → ignore invalid, show notice.
- Mobile filter sheet preserves unsaved state until "Show N results" is tapped.

---

## F3 — Listing detail → contact

```mermaid
flowchart TD
  A[Open listing] --> B{Listing active?}
  B -- no --> C[Disabled actions + reason]
  B -- yes --> D{Activation Lock OFF?}
  D -- no --> E[Contact blocked + explanation]
  D -- yes --> P{Seller shows phone?}
  P -- no --> Q[Contact disabled + explanation]
  P -- yes --> R[Masked number + sign-in gate]
  R --> G{Logged in?}
  G -- no --> H[Auth flow F4 → return]
  G -- yes --> F[Tap Chat or Call]
  F --> I[Safety tips F11]
  H --> I
  I --> J[Continue]
  J --> K[Reveal number + log contact_event]
  K --> L[Open WhatsApp deep link / tel:]
```

**Steps**
1. Buyer opens a listing: gallery, price, trust badges, specs, seller card, map.
2. Contact buttons are disabled if the listing is sold, removed, suspended,
   Activation Lock is ON, or the seller has hidden their phone.
3. Anonymous visitors see a masked number; an account is required to reveal it.
4. First contact shows safety tips (once per session per listing).
5. Auth gate if anonymous → return to the same listing.
6. The reveal is rate-limited (50/day per user), `contact_event` is recorded, then
   WhatsApp/call opens.

**Edge cases**
- Listing sold between view and tap → show "This item is no longer available" and
  suggest similar listings.
- Daily reveal limit reached → "Try again tomorrow"; no number is returned.
- Seller has no phone/WhatsApp → hide that channel.
- Repeat contacts within the session → skip safety modal, still log events.

---

## F4 — Auth (email + password)

```mermaid
flowchart LR
  A[Protected action] --> B[Enter email + password]
  B --> C{Account exists?}
  C -- no --> D[Register: name, email, password]
  C -- yes --> E[Login]
  D --> F[PBKDF2 hash + insert user]
  E --> G[Verify hash]
  F --> H[Issue JWT]
  G -- valid --> H
  G -- invalid --> I[Generic invalid credentials]
  H --> J[Store token + resume intent]
```

**Steps**
1. Any protected action opens the sign-in page with `?next=<return path>`.
2. New user registers with name, email and password (min 8 chars).
3. Logging in verifies the PBKDF2 hash and returns a JWT (7-day expiry).
4. The web app stores the token and sends it as `Authorization: Bearer`.
   The API also sets an httpOnly session cookie for same-origin deployments.
5. Return to the exact original intent.

**Edge cases**
- Wrong password or unknown email → same generic "invalid credentials" message.
- Duplicate email → 409 on register.
- Suspended account → 403.
- Expired/invalid token → 401 and the client clears the token.
- Closing the form → no data lost.

**Security notes**
- Passwords hashed with PBKDF2-SHA256, 100,000 iterations (Workers cap), per-user salt.
- JWT secret via `JWT_SECRET` env / `wrangler secret put`. Never commit it.
- Client token storage is localStorage for the scaffold; move to httpOnly cookie
  via a Next.js BFF before launch.

---

## F5 — Post a listing (individual)

```mermaid
flowchart TD
  A[+ Post Ad] --> B{Logged in?}
  B -- no --> C[F4 Auth]
  B -- yes --> D[Step 1 Category]
  C --> D
  D --> E[Step 2 Details]
  E --> F[Step 3 Price]
  F --> G[Step 4 Photos 3-10]
  G --> H[Step 5 Location]
  H --> I[Step 6 Review]
  I --> J[Publish → pending_review]
  J --> K[Moderation F9]
  K -- approve --> L[Active listing + notification]
  K -- reject --> M[Rejected + reason + edit]
```

**Steps**
1. Category (family → model).
2. Details: condition, storage, colour, battery health, Activation Lock, warranty,
   bill, box/accessories, description.
3. Price + negotiable toggle.
4. Photos: min 3, max 10, drag to reorder, first = cover, auto-compress and strip EXIF.
5. Location: city + area, contact preference.
6. Review summary → publish.
7. Listing enters `pending_review`; seller sees "usually approved within 15 minutes".

**Edge cases**
- Draft lost on refresh → autosave draft locally and in DB.
- Upload fails → keep other photos, retry per-file.
- Activation Lock = ON → publish blocked with guidance.
- Price = 0 / absurd → validation warning.
- Duplicate listing → warning + link to existing.

---

## F6 — Dealer onboarding & storefront

```mermaid
flowchart LR
  A[Apply as dealer] --> B[Submit shop details]
  B --> C[Admin review F9]
  C -- approved --> D[Verified dealer badge]
  C -- rejected --> E[Reason + reapply]
  D --> F[Dealer storefront /dealer/slug]
  D --> G[Bulk post listings]
```

**Steps**
1. Seller taps "Become a dealer" → shop name, address, area, phone, GST (optional).
2. Admin reviews and approves.
3. Dealer gets a storefront and a verified badge.
4. Dealer posts listings (v1: same wizard; bulk import is phase 2).

**Edge cases**
- Suspended dealer → storefront shows "unavailable", listings hidden.
- Duplicate shop name → admin resolves.

---

## F7 — Wishlist

1. Tap heart on a card/detail → auth if needed → optimistic save.
2. Wishlist page lists saved cards; sold items show a dimmed "Sold" badge.
3. Empty state (OLX shot 3) with a "Discover" CTA.
4. Remove via heart; undo toast.

**Edge cases**
- Listing removed → card shows "No longer available" with a remove action.

---

## F8 — Report a listing

```mermaid
flowchart LR
  A[Report this ad] --> B[Choose reason]
  B --> C[Optional notes]
  C --> D[Submit]
  D --> E[Confirmed + tracking]
  E --> F[Admin queue F9]
  F --> G[Action + reporter notified]
```

**Steps**
1. Tap "Report this ad" (detail footer or card overflow).
2. Choose reason: fake/counterfeit, stolen/locked, wrong category, spam, offensive,
   other.
3. Optional notes + submit.
4. Confirmation with what happens next.
5. Admin handles it; reporter sees the outcome in notifications.

**Edge cases**
- Duplicate report by same user → coalesced.
- Reporting own listing → blocked.
- Anonymous reporting allowed, rate-limited by IP.

---

## F9 — Admin moderation

```mermaid
flowchart TD
  A[Admin queue] --> B{Type}
  B -- new listing --> C[Review listing]
  B -- report --> D[Review report]
  B -- dealer app --> E[Review dealer]
  C --> F{Decision}
  D --> F
  E --> F
  F -- approve --> G[Publish / dismiss]
  F -- reject --> H[Reject with reason]
  F -- action --> I[Remove / warn / suspend / ban]
  G --> J[Audit log + notify]
  H --> J
  I --> J
```

**Steps**
1. See pending listings, reports, dealer applications.
2. Open item: photos, attributes, seller history, prior reports.
3. Decide: approve, reject (reason), dismiss, remove, warn, suspend, ban.
4. Action is logged (actor, timestamp, reason) and the affected user is notified.

**Edge cases**
- Bulk approve safe listings.
- Undo within 5 minutes.
- Every action requires a reason when punitive.

---

## F10 — Chat & offer (v1.5, design now)

```mermaid
flowchart LR
  A[Chat with seller] --> B[Thread]
  B --> C[Ask question]
  B --> D[Make offer ₹X]
  D --> E[Seller notified]
  E --> F{Response}
  F -- accept --> G[Deal agreed offline]
  F -- counter --> D
  F -- decline --> H[Closed]
```

**v1 behaviour:** no in-app chat. "Chat with seller" opens WhatsApp with a prefilled
message:
`Hi, I'm interested in your <title> listed at ₹<price> on IExchange: <url>`.

**Phase 2:** split-pane inbox, quick filters, offer cards, system notices for
inactive ads, composer tabs (Questions / Make offer).

---

## F11 — Safety tips

- Triggered before the first contact/offer on a listing in a session.
- Content: no OTP/UPI sharing, no advance payment, meet in public, verify Activation
  Lock/serial/battery, report suspicious users.
- Primary: "Continue to contact"; secondary: "Cancel".
- Never shown to the listing's own seller.

---

## F12 — Notifications

Event types (v1):
- Listing approved / rejected (with reason)
- Listing about to expire / expired
- New inquiry on your listing
- Moderation outcome on your report

Behaviour: bell count, mark-all-read, empty state (OLX shot 10), deep links to the
relevant listing or report.

---

## Cross-cutting rules

| Rule | Behaviour |
|---|---|
| Auth gate | Only Contact, Wishlist, Post Ad, Report(optional), Admin require auth |
| Return intent | After auth, always return to the page/action the user started |
| Contact tracking | Log before opening WhatsApp/call; never block on analytics failure |
| Moderation | New and materially-edited listings go to `pending_review` |
| Expiry | Listings expire at 45 days; renew prompt at day 40 |
| Banned users | Session invalidated, listings hidden, number cannot re-register |
| Ethics | No dark patterns, no fake urgency, no hidden fees |
