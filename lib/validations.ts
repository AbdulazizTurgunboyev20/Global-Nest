import { z } from "zod";
import { CATEGORIES, COUNTRIES } from "./constants";

export const registerSchema = z.object({
  email: z.string().email("Invalid email").transform((s) => s.trim().toLowerCase()),
  password: z.string().min(6, "Password must be at least 6 characters"),
  name: z.string().max(100).optional().transform((s) => (s?.trim() || undefined)),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email").transform((s) => s.trim().toLowerCase()),
  password: z.string().min(1, "Password is required"),
});

export const createListingSchema = z.object({
  title: z.string().min(1, "Title is required").max(200).trim(),
  description: z.string().min(1, "Description is required").max(5000).trim(),
  price: z.number().min(0, "Price must be non-negative"),
  category: z.enum(["Furniture", "Electronics", "Kitchen", "HomeAppliances", "Decorations", "Other"]),
  country: z.string().min(1, "Country is required").max(100).trim(),
  city: z.string().min(1, "City is required").max(100).trim(),
  latitude: z.number().min(-90).max(90).optional().nullable(),
  longitude: z.number().min(-180).max(180).optional().nullable(),
  tags: z.array(z.string().max(50)).optional().default([]),
  images: z.array(z.string().url()).optional().default([]),
  isFeatured: z.boolean().optional(),
});

export const updateListingSchema = createListingSchema.partial();

export const messageSchema = z.object({
  body: z.string().min(1, "Message cannot be empty").max(2000).trim(),
});

export const reportSchema = z.object({
  reason: z.string().min(1, "Reason is required").max(200).trim(),
  details: z.string().max(1000).optional(),
});

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const listingFiltersSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  country: z.string().max(100).optional(),
  city: z.string().max(100).optional(),
  category: z.enum(["Furniture", "Electronics", "Kitchen", "HomeAppliances", "Decorations", "Other"]).optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  keyword: z.string().max(200).optional(),
  language: z.string().max(10).optional(),
  featured: z.enum(["true", "false"]).optional(),
  latest: z.enum(["true", "false"]).optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CreateListingInput = z.infer<typeof createListingSchema>;
export type MessageInput = z.infer<typeof messageSchema>;
export type ReportInput = z.infer<typeof reportSchema>;
