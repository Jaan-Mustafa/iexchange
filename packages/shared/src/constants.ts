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

export const REPORT_REASON_LABELS: Record<
  (typeof REPORT_REASONS)[number],
  string
> = {
  counterfeit: "Counterfeit or fake",
  stolen_or_locked: "Stolen or Activation Locked",
  wrong_category: "Wrong category",
  spam: "Spam or duplicate",
  offensive: "Offensive content",
  other: "Something else",
};

export const CONTACT_CHANNELS = ["whatsapp", "call"] as const;
export const CONTACT_REVEALS_PER_DAY = 50;
export const DISTANCE_RADII_KM = [10, 25, 50, 100, 250] as const;

export const MAX_LISTING_IMAGES = 8;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_LISTING_IMAGE_BYTES = 50 * 1024 * 1024;
export const IMAGE_FULL_EDGE = 1600;
export const IMAGE_THUMB_EDGE = 400;

export const CATEGORY_LABELS: Record<Category, string> = Object.fromEntries(
  CATEGORIES.map((category) => [category.slug, category.label]),
) as Record<Category, string>;

export const CONDITION_LABELS: Record<Condition, string> = Object.fromEntries(
  CONDITIONS.map((condition) => [condition.value, condition.label]),
) as Record<Condition, string>;
