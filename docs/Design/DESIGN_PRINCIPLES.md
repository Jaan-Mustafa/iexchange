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

| Aspect | Decision |
|---|---|
| Base | White surfaces, light neutral background (`#F7F7F8`) |
| Brand | One blue accent — used only for primary actions and links |
| Semantic | Green = verified/sold-good, Amber = pending/warning, Red = report/danger |
| Typography | **Geist** (fallback Inter); tabular numerals for all prices |
| Spacing | 8pt grid: 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 |
| Radius | Cards 12px, inputs/buttons 8px, chips/pills fully rounded |
| Elevation | Borders over shadows. One soft shadow only for sticky/popover layers |
| Iconography | Lucide, 20px, stroke 1.75 |
| Imagery | 4:3 listing cards, 1:1 thumbnails, original seller photos only |
| Motion | 120–200ms ease-out; respect `prefers-reduced-motion` |

**Palette note:** OLX uses dark teal + heavy blue promo rails. We deliberately move
to a **near-black + single blue + neutral grays** system. It reads more premium,
which is the entire point of an Apple-only marketplace.

---

## 4. Design tokens

```css
:root {
  /* surfaces */
  --background: #ffffff;
  --surface: #f7f7f8;
  --surface-strong: #efeff1;
  --border: #e5e7eb;
  --border-strong: #d1d5db;

  /* text */
  --foreground: #111113;
  --muted-foreground: #6b7280;

  /* brand */
  --brand: #0b5fff;
  --brand-foreground: #ffffff;
  --brand-soft: #eaf1ff;

  /* semantic */
  --success: #16a34a;
  --success-soft: #e9f8ef;
  --warning: #d97706;
  --warning-soft: #fef3e2;
  --danger: #dc2626;
  --danger-soft: #fdecec;

  /* radius */
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-full: 999px;

  /* type scale */
  --text-xs: 12px;
  --text-sm: 14px;
  --text-base: 16px;
  --text-lg: 18px;
  --text-xl: 24px;
  --text-2xl: 32px;
  --text-3xl: 40px;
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
