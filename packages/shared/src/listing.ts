import { z } from "zod";
import {
  CATEGORIES,
  CITIES,
  CONDITIONS,
  CONTACT_CHANNELS,
  LISTING_STATUSES,
  MAX_LISTING_IMAGES,
  REPORT_REASONS,
} from "./constants";

type CategoryValue = (typeof CATEGORIES)[number]["slug"];
type ConditionValue = (typeof CONDITIONS)[number]["value"];

const categoryValues = CATEGORIES.map((category) => category.slug) as [
  CategoryValue,
  ...CategoryValue[],
];
const conditionValues = CONDITIONS.map((condition) => condition.value) as [
  ConditionValue,
  ...ConditionValue[],
];

export const categorySchema = z.enum(categoryValues);
export const conditionSchema = z.enum(conditionValues);
export const listingStatusSchema = z.enum(LISTING_STATUSES);
export const reportReasonSchema = z.enum(REPORT_REASONS);
export const contactChannelSchema = z.enum(CONTACT_CHANNELS);

export const createListingSchema = z.object({
  title: z.string().trim().min(5).max(120),
  category: categorySchema,
  model: z.string().trim().min(1).max(80),
  storage: z.string().trim().max(40).optional(),
  color: z.string().trim().max(40).optional(),
  condition: conditionSchema,
  price: z.coerce.number().int().positive().max(10_000_000),
  description: z.string().trim().max(4000).optional(),
  city: z.enum(CITIES).default("Bangalore"),
  area: z.string().trim().max(120).optional(),
  batteryHealth: z.coerce.number().int().min(0).max(100).optional(),
  activationLockFree: z.boolean().default(true),
  hasBill: z.boolean().default(false),
  hasWarranty: z.boolean().default(false),
});

export const updateListingSchema = createListingSchema.partial();

export const imageOrderSchema = z.object({
  imageIds: z
    .array(z.string().min(1))
    .min(1)
    .max(MAX_LISTING_IMAGES),
});

export const sellerStatusSchema = z.object({
  status: z.enum(["sold", "removed"]),
});

export const listingQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  category: categorySchema.optional(),
  model: z.string().trim().max(100).optional(),
  city: z.string().trim().max(100).optional(),
  condition: conditionSchema.optional(),
  minPrice: z.coerce.number().int().nonnegative().optional(),
  maxPrice: z.coerce.number().int().nonnegative().optional(),
  minBattery: z.coerce.number().int().min(0).max(100).optional(),
  hasBill: z.coerce.boolean().optional(),
  hasWarranty: z.coerce.boolean().optional(),
  sort: z
    .enum(["newest", "price_asc", "price_desc", "distance"])
    .default("newest"),
  lat: z.coerce.number().min(-90).max(90).optional(),
  lng: z.coerce.number().min(-180).max(180).optional(),
  radiusKm: z.coerce.number().int().positive().max(250).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const reportSchema = z.object({
  reason: reportReasonSchema,
  notes: z.string().trim().max(1000).optional(),
});

export const contactSchema = z.object({
  channel: contactChannelSchema,
});

export type CreateListingInput = z.infer<typeof createListingSchema>;
export type UpdateListingInput = z.infer<typeof updateListingSchema>;
export type ListingQuery = z.infer<typeof listingQuerySchema>;
export type ReportInput = z.infer<typeof reportSchema>;
export type ContactInput = z.infer<typeof contactSchema>;
export type ImageOrderInput = z.infer<typeof imageOrderSchema>;
export type SellerStatusInput = z.infer<typeof sellerStatusSchema>;
