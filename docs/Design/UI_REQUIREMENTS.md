# IExchange — UI Requirements

Page-by-page design requirements. Reference screenshots: `~/Desktop/OLX`
(shot 1 = home, 2 = category results, 3 = wishlist empty, 4 = inbox,
5–6 = post ad, 7 = listing detail, 8 = safety modal, 9 = chat/offer,
10 = notifications empty).

Breakpoints: **mobile < 640**, **tablet 640–1024**, **desktop ≥ 1024**.
Container: max 1280px, 16px gutters mobile / 24px desktop.

---

## 1. Global header

**Mobile**
- Row 1: logo (left), location chip (center-left), notifications + profile (right).
- Row 2: full-width search field.
- Sticky on scroll; collapses to a compact bar.
- Bottom tab bar (mobile only): Home · Search · Post · Wishlist · Inbox.

**Desktop**
- Single row: logo · location selector · search (flex-grow) · Wishlist · Chat ·
  Profile · **+ Post Ad** (primary) · Notifications.
- Row 2: horizontal category pills with a "All Categories" trigger.
- Sticky header; search gains focus with `⌘K`.

**Requirements**
- Location selector opens a city/area picker; v1 default **Bangalore**.
- Search placeholder: `Search iPhone 15, MacBook Air, AirPods…`.
- Post Ad CTA visible on every page (auth-gated → redirect back after login).
- Unread counts on Chat and Notifications.
- Active category pill is visually distinct (filled brand-soft, brand text).

**Acceptance**
- Header fits at 375px with no horizontal scroll.
- All header actions reachable with keyboard; focus order logical.

---

## 2. Home page

**Sections (top → bottom)**
1. Hero banner — one clean image/slot; **no** third-party ad rails.
2. Category grid — tiles: iPhones, MacBooks, iPads, Apple Watch, AirPods,
   Accessories. Icon + label, 3-up mobile / 6-up desktop.
3. Trust banner — "Get verified to build trust" with a single CTA.
4. **Fresh recommendations** — listing card grid (2-up mobile, 4-up desktop).
5. **Popular models** — chip row (iPhone 15, iPhone 14, MacBook Air M2…).
6. Recently viewed (if any).
7. Footer.

**Requirements**
- SSR the first screenful of listings for SEO and LCP.
- Cards lazy-load images with a 4:3 aspect-ratio placeholder (no layout shift).
- Trust banner hidden for already-verified users.
- Empty supply state: "No listings yet in your area — be the first to post."

**Acceptance**
- LCP < 2.5s on a mid-range Android over 4G.
- Category tiles are links with descriptive aria-labels.

---

## 3. Search / category results

**Layout**
- Breadcrumb: `Home / iPhones / iPhone 13 in Bangalore`.
- H1: `iPhone 13 in Bangalore` + one-line SEO intro (collapsible "Read more").
- Results toolbar: result count, **Sort by** (Newest, Price low→high, Price high→low).
- Left filter rail (desktop) / "Filters" button opening a full-height `Sheet` (mobile).
- Listing grid: 2-up mobile, 3-up tablet, 4-up desktop.
- Pagination or "Load more" (no infinite scroll in v1).

**Filters (v1)**
- Model / variant
- Price range (min–max + slider)
- Condition (Like New / Excellent / Good / Fair)
- Storage
- Battery health (≥ 80% / ≥ 90%)
- City / area
- Has bill / Under warranty (toggles)
- Seller type (Individual / Dealer)

**Requirements**
- Filter state is reflected in the URL (shareable/SEO-friendly).
- Active filters shown as removable chips above results.
- Result count updates immediately; skeleton grid while loading.
- Zero results: helpful message + "Clear filters" + suggested models.
- Each card shows: badges, price, date, title, key specs, condition, battery,
  area, seller type, and quick contact actions on hover/focus (desktop).

**Acceptance**
- Applying a filter never causes a full page reload or layout jump.
- Mobile filter sheet has a sticky "Show N results" button.

---

## 4. Listing detail

**Desktop: two columns**
- **Left (main):**
  - Image gallery: main image + thumbnails, arrows, image counter, pinch/zoom.
  - Title, price (large, tabular), posted date, Ad ID.
  - Badge row: Verified, Condition, Battery, Activation Lock, Warranty.
  - Key specs grid: model, storage, colour, battery health, warranty, bill.
  - **Overview** row: owner type, location, posted date.
  - Description (seller text), expandable.
  - "Report this ad".
  - Related listings carousel.
  - SEO keyword chips.
- **Right (sticky rail):**
  - Price, "Make offer" (phase 2) / "Contact seller" (v1).
  - Seller card: name, verified badge, rating, member since, items listed.
  - Primary **Chat with seller** + secondary **Call seller** (v1: WhatsApp deep link).
  - Map preview with approximate area.
  - Safety tips link + Ad ID + report.

**Mobile**
- Full-bleed gallery at top.
- Sticky bottom action bar: price on the left, **Chat / Call** buttons on the right.
- Specs in collapsible sections.

**Requirements**
- If Activation Lock is `ON` or the listing is `sold` / `removed` / `suspended`,
  the contact actions are disabled with an explanation.
- Show "Last updated" and a soft warning if the listing is older than 30 days.
- Structured data (`Product` + `Offer`) for SEO.
- Canonical URL per listing; OG image = first photo.

**Acceptance**
- Contact click fires a tracked `contact_event` before opening WhatsApp/call.
- Gallery is keyboard- and swipe-navigable.
- Page usable with images blocked (alt text + layout holds).

---

## 5. Post ad (multi-step wizard)

**Steps**
1. **Category** — two-pane chooser (family → model), as in OLX shot 5.
2. **Details** — condition, storage, colour, battery health, activation lock,
   warranty, bill, description.
3. **Price** — asking price + optional negotiable toggle.
4. **Photos** — up to 8 (min 1 to submit), reorder, first photo = cover, guidance copy.
5. **Location** — city + area (Bangalore only in v1) + contact preference.
6. **Review & publish** — summary, edit links, publish CTA.

**Requirements**
- Progress indicator across all steps; back/next preserved in URL or state.
- Autosave draft locally; resume on return.
- Inline validation; never lose entered data on error.
- Photo rules: JPG/PNG/HEIC ≤ 10MB, auto-compress to WebP, strip EXIF GPS.
- After publish: `pending_review` state with "Usually approved within 15 minutes".
- Dealer accounts get a "Post another" shortcut and bulk-post entry.

**Acceptance**
- A first-time seller can publish a valid listing in under 2 minutes.
- Required fields block publish with clear inline errors.
- Draft survives refresh and tab close.

---

## 6. Auth — email + password

**Screens**
- **Sign in:** email, password, primary "Sign in", link to "Create an account".
- **Register:** name (optional), email, password (min 8), primary "Create account",
  link to "Sign in".
- Both screens carry `?next=<return path>` so users resume the original intent.
- **Later:** email verification banner, "Forgot password" flow.

**Requirements**
- Triggered by Contact, Wishlist, Post Ad — return user to the original intent.
- Show inline, human-readable errors; never reveal whether the email exists.
- Passwords are never displayed; use `autocomplete="current-password"` /
  `"new-password"`.
- Session is a 7-day JWT; the API also sets an httpOnly `iexchange_session` cookie.
- Header shows the signed-in name/email and a sign-out action.
- Rate-limit login attempts server-side (follow-up milestone).

**Acceptance**
- Register → immediately signed in and returned to the originating page.
- Invalid credentials show one generic message.
- Expired/invalid token signs the user out and returns them to `/login`.
- No password is ever logged or sent anywhere except the auth endpoints.

---

## 7. Wishlist

- Tab header `WISHLIST`.
- Grid of saved listing cards with remove (heart) action.
- **Empty state** (OLX shot 3): illustration, "You haven't saved any devices yet",
  "Discover" CTA to home.
- Saved items show price and "Sold" state; if sold, card dims with a badge.

**Acceptance**
- Heart toggle is optimistic and reversible.
- Wishlist requires auth; anonymous taps route to login and return.

---

## 8. Inbox / chat (phase 2, design now)

- Split pane (desktop) / list → thread (mobile).
- Quick filters: All · Unread · Important · Buying · Selling.
- Thread header: counterpart name, verified badge, item summary, Call, More, Close.
- Message bubbles; offer card styled distinctly (`YOUR OFFER ₹80,000`).
- System notices: "Ad inactive. Chat will be deleted in N days."
- Composer: Questions / Make offer tabs (OLX shot 9).
- Empty states for list and thread.

**v1 fallback:** Chat is not built; "Chat with seller" opens a WhatsApp deep link
with a prefilled message containing the listing title, price and URL.

**Acceptance**
- Any v1 "Chat" affordance maps to WhatsApp; no dead-end button.
- System/automated messages are visually distinct from user messages.

---

## 9. Notifications

- Bell in header with unread dot/count.
- Empty state (OLX shot 10): "No notifications" + short helper.
- v1 event types: listing approved/rejected, listing expiring, new inquiry,
  moderation action on your report.

**Acceptance**
- Mark-all-read; per-item read state persists.

---

## 10. Dealer storefront

- `/dealer/[slug]` — banner, shop name, verified badge, rating, area, member since,
  items listed count, "Call shop" action.
- Grid of the dealer's active listings with the same card component.
- Filters limited to model, price, condition.
- Admin-controlled "Verified dealer" badge only.

**Acceptance**
- Storefront is SSR/ISR and indexable.
- Suspended dealers show a neutral "unavailable" page, not a 404.

---

## 11. Admin moderation

- Protected route (`/admin`), role-gated, no public linking.
- **Queue:** pending listings, reported listings, reported users, dealer applications.
- **Listing review:** photos, attributes, seller history, approve/reject with reason.
- **Report handling:** reason, reporter, target, history, actions:
  dismiss / remove listing / warn / suspend user / ban.
- **Users & dealers:** search, verification toggle, suspension.
- Dense tables (TanStack) + detail drawer. No consumer polish needed.

**Acceptance**
- Every moderation action is logged with actor, timestamp, reason.
- Rejection reasons are shown to the seller in Notifications.

---

## 12. Safety tips modal

Adopt OLX shot 8. Triggered before the first contact/offer on a listing.

Content:
- Don't share UPI PIN/OTP or scan unknown QR codes.
- Never pay or hand over the device in advance.
- Meet in a public place; inspect the device before paying.
- Check Activation Lock, serial and battery health in person.
- Report suspicious users.
- Primary button: **Continue to contact**; secondary: **Cancel**.

**Acceptance**
- Shown once per session per listing, dismissible, keyboard-accessible.
- Never blocks a seller from managing their own listing.

---

## 13. Global states

| State | Treatment |
|---|---|
| Loading | Skeleton matching final layout; no spinners over 300ms |
| Empty | Illustration + one-line explanation + single CTA |
| Error | Plain-language message + retry; never a stack trace |
| Offline | Banner "You're offline" + cached content |
| 404 | Helpful search + "Back to home" |
| 403 | "You don't have access" + sign-in link |
| Image fail | Neutral placeholder with alt text |

---

## 14. SEO requirements (design-affecting)

- Every listing and category page is server-rendered.
- One `<h1>` per page; heading order is semantic.
- Listing URLs: `/listing/[slug]-[shortId]`.
- Category URLs: `/iphones/[model]` and `?area=` for locality.
- Structured data: `Product`, `Offer`, `BreadcrumbList`.
- OG/Twitter images per listing (first photo).
- Meta description auto-generated from title + price + area + condition.
