export const CITIES = ["Bangalore"] as const;

export const CATEGORIES = [
  { slug: "iphones", label: "iPhones" },
  { slug: "macbooks", label: "MacBooks" },
  { slug: "ipads", label: "iPads" },
  { slug: "watches", label: "Apple Watch" },
  { slug: "airpods", label: "AirPods" },
  { slug: "accessories", label: "Accessories" },
] as const;

export type Category = (typeof CATEGORIES)[number]["slug"];

export const CONDITIONS = [
  { value: "like_new", label: "Like New" },
  { value: "excellent", label: "Excellent" },
  { value: "good", label: "Good" },
  { value: "fair", label: "Fair" },
] as const;

export type Condition = (typeof CONDITIONS)[number]["value"];

export const LISTING_STATUSES = [
  "draft",
  "pending_review",
  "active",
  "sold",
  "removed",
  "rejected",
  "expired",
] as const;

export const REPORT_REASONS = [
  "counterfeit",
  "stolen_or_locked",
  "wrong_category",
  "spam",
  "offensive",
  "other",
] as const;

export const CONTACT_CHANNELS = ["whatsapp", "call"] as const;

export const CATEGORY_LABELS: Record<Category, string> = Object.fromEntries(
  CATEGORIES.map((category) => [category.slug, category.label]),
) as Record<Category, string>;

export const CONDITION_LABELS: Record<Condition, string> = Object.fromEntries(
  CONDITIONS.map((condition) => [condition.value, condition.label]),
) as Record<Condition, string>;
