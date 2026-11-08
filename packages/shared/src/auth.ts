import { z } from "zod";

export const emailSchema = z
  .string()
  .trim()
  .max(254)
  .email()
  .transform((value) => value.toLowerCase());

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(128, "Password must be at most 128 characters");

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  email: emailSchema,
  password: passwordSchema,
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(128),
});

export const phoneSchema = z
  .string()
  .trim()
  .max(20)
  .refine(
    (value) => value === "" || /^\+[1-9]\d{7,14}$/.test(value),
    "Use international format, e.g. +919800000001",
  );

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  phone: phoneSchema.optional(),
  showPhone: z.boolean().optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

export type AuthUser = {
  id: string;
  email: string | null;
  name: string | null;
  phone: string | null;
  showPhone: boolean;
  role: "buyer" | "seller" | "dealer" | "admin";
};
