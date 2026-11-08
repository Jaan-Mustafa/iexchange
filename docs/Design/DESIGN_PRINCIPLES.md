# IExchange — Design Principles

Visual and interaction direction for the IExchange marketplace. Derived from the
OLX reference screenshots in `~/Desktop/OLX`, adapted for an **Apple-only,
trust-first, Bangalore-first** product.

---

## 1. Product personality

**Calm, trustworthy, efficient.**

Think Apple Store restraint crossed with marketplace utility: generous whitespace,
one clear action per screen, photos dominating, and trust signals always visible.
We are *not* an ad-cluttered classifieds board, and we are *not* a flashy startup
landing page.

---

## 2. Core principles

1. **Trust before price.** Verification, condition grade, battery health and seller
   history must be visible on the card, not buried in the detail page.
2. **Photos do the talking.** The image is the hero. Cards should be ~70% photo.
   No gradients, no decorative frames, no busy chrome.
3. **Mobile-first, desktop-enhanced.** Design at 375px first; the desktop layout is
   a widening of the same hierarchy, never a different product.
4. **One primary action per screen.** Buyers: *Contact seller*. Sellers: *Publish*.
   Admin: *Resolve*. Everything else is secondary.
5. **Progressive disclosure.** Show the minimum needed to decide; reveal the rest
   on demand (filters as a sheet on mobile, "show all specs" on detail).
6. **Honest states.** Empty, loading, error, sold, pending-moderation and removed
   states are designed, not left as blank screens.
7. **Fast by default.** No blocking modals, no skeleton longer than 300ms, motion
   under 200ms, images lazy-loaded.
8. **Consistent, not clever.** Reuse one card, one button, one badge vocabulary.
   Novelty is a cost, not a feature.

---

## 3. Visual direction

See **ADR-012** for the full direction. Summary:

| Aspect | Decision |
|---|---|
| Base | White surfaces, `#F5F5F7` quiet panels |
| Accent | Ink (`#1D1D1F`) for primary actions and active states; no blue UI accent |
| Semantic | Green = success, Amber = pending/warning, Red = danger/report |
| Typography | **Geist** only (no SF Pro); display 600 with tight tracking; tabular numerals |
| Spacing | 4pt scale; sections 48/64/80–120px; container 1200px, forms 720px |
| Radius | Media/cards 18px, controls 12px, buttons/chips pill |
| Elevation | None by default; one shadow only for modals/menus |
| Iconography | Lucide, 16–20px, one weight; no icon in every badge |
| Imagery | Photo-first, 4:3 cards; original seller photos only; no stock/AI images |
| Motion | 200–400ms ease-out, rare; respect `prefers-reduced-motion` |

**Palette note:** inspired by the restraint of Apple Store/Retail — near-black
and neutral grays with black primary actions. The pink→orange title gradient is
the only chromatic accent; blue is intentionally absent from the UI.

---

## 4. Design tokens

```css
:root {
  /* surfaces */
  --background: #ffffff;
  --surface: #f5f5f7;
  --surface-strong: #e8e8ed;
  --border: #d2d2d7;

  /* text */
  --foreground: #1d1d1f;
  --muted-foreground: #636366;

  /* accent */
  --brand: #1d1d1f;
  --brand-hover: #000000;
  --brand-foreground: #ffffff;
  --brand-soft: #f5f5f7;

  /* semantic */
  --success: #1d9a4b;
  --success-soft: #e9f8ef;
  --warning: #b25000;
  --warning-soft: #fff3e6;
  --danger: #d70015;
  --danger-soft: #ffe9eb;

  /* radius */
  --radius-control: 12px;
  --radius-card: 18px;
  --radius-full: 9999px;

  /* type scale */
  --text-micro: 12px;
  --text-small: 14px;
  --text-body: 17px;
  --text-h3: 20px;
  --text-h2: 28px;
  --text-h1: 44px;
  --text-display: 72px;
}
```

Rules:
- Prices always use `font-variant-numeric: tabular-nums`.
- Never introduce a color outside this token set without adding it here first.
- Maximum two font weights per screen region (usually 400 + 600).

---

## 5. Trust & safety UI patterns (mandatory)

These are the product's differentiator and must appear consistently:

| Pattern | Where | Behaviour |
|---|---|---|
| **Verified badge** | Seller name, card, detail | Blue check + tooltip "Verified account" |
| **Condition grade** | Card, detail, filters | `Like New / Excellent / Good / Fair` chip |
| **Battery health** | Apple devices | `Battery 92%` chip; red if < 80% |
| **Activation Lock status** | Detail | `Activation Lock: OFF` (green) / `ON` (red, blocks contact) |
| **Seller rating** | Detail, dealer storefront | `4.6 ★ (23 deals)` |
| **Report listing** | Detail footer, card overflow | Opens report sheet |
| **Safety tips modal** | Before first contact / offer | Adopt OLX "Tips for a safe deal" pattern |
| **Photo authenticity hint** | Post-ad | "Use real photos of your device" |
| **Ad ID + posted date** | Detail | For support and reporting |

Anti-patterns to avoid: hiding a low battery health, showing "ELITE" upsell noise
in v1, or letting a contact button work on a suspended listing.

---

## 6. What we adopt from OLX vs. what we change

### Adopt
- Global header: logo, location selector, search, wishlist, chat, profile, **+ Post Ad**.
- Horizontal category pills under the header.
- Breadcrumb + H1 + short SEO intro on category pages.
- Left filter rail on desktop → bottom sheet on mobile.
- Listing card anatomy: image, badges, price, title, specs, location, contact actions.
- Split-pane inbox with quick filters.
- Safety-tips modal before an offer/contact.
- Clear empty states with a single CTA.
- Ad ID + "Report this ad" on detail.

### Change
- **Remove** third-party ad rails (GoDaddy) and promo clutter.
- **Remove** "ELITE / SPOTLIGHT / FEATURED" upsell badges in v1; replace with
  **Verification / Condition / Battery** trust badges.
- **Reduce** color noise: one brand blue, neutral surfaces.
- **Tighten** typography and spacing for a premium, Apple-adjacent feel.
- **Mobile-first** contact bar pinned to the bottom of the detail page.
- **Add** Apple-specific attributes (storage, battery health, activation lock,
  warranty, bill) to cards and filters.
- **De-emphasise** dealer promotional rows; emphasise real listings.

---

## 7. Accessibility

- WCAG 2.2 AA contrast for text and interactive elements.
- Minimum **44×44px** touch targets.
- Visible focus ring on every interactive element (`outline: 2px solid var(--brand)`).
- All listing images require alt text (`iPhone 13 128GB Blue – front`).
- Forms: label + helper + inline error, never placeholder-only.
- Keyboard-navigable filters, gallery, and modals; trap focus in modals.
- Respect `prefers-reduced-motion` and `prefers-color-scheme` (dark mode deferred).

---

## 8. Component inventory (shadcn/ui mapping)

| Need | Component |
|---|---|
| Buttons | `Button` (primary / secondary / ghost / destructive) |
| Badges | `Badge` (verified, condition, battery, status) |
| Cards | `Card` + custom `ListingCard` |
| Filters | `Sheet` (mobile), `Accordion`, `Slider`, `Checkbox`, `Select` |
| Search | `Command` for autocomplete |
| Forms | `Form`, `Input`, `Textarea`, `RadioGroup`, `Switch` |
| Photo upload | Custom dropzone + `Progress` |
| Modals | `Dialog`, `AlertDialog` |
| Feedback | `Sonner` toasts, `Skeleton`, `Spinner` |
| Inbox | Custom list + `ScrollArea` |
| Admin tables | `Table` + TanStack Table |
| Navigation | `Tabs`, `Breadcrumb`, `DropdownMenu` |

Only build a new primitive when shadcn has no reasonable fit. All new components
must consume tokens — no hard-coded hex values.
