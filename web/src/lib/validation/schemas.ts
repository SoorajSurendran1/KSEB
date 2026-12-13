import { z } from "zod";
import { isSafeAssetUrl } from "@/lib/utils";

const safeAssetUrl = z
  .string()
  .trim()
  .max(500)
  .refine(
    (v) => !v || isSafeAssetUrl(v),
    "Must be a relative /path or http/https URL"
  );

export const loginSchema = z.object({
  email: z.string().email("Valid email is required").max(255),
  password: z.string().min(6, "Password must be at least 6 characters").max(128),
  totpCode: z.string().regex(/^\d{6}$/).optional().or(z.literal("")),
});

export const announcementSchema = z.object({
  id: z.string().optional(),
  title_ml: z.string().min(2).max(300),
  title_en: z.string().min(2).max(300),
  summary_ml: z.string().min(2).max(600),
  summary_en: z.string().min(2).max(600),
  body_ml: z.string().min(2).max(10000),
  body_en: z.string().min(2).max(10000),
  category: z.enum(["notice", "power_outage", "circular", "office_update", "safety"]),
  source_type: z.enum(["section_custom", "kseb_official"]).default("section_custom").optional(),
  external_url: z
    .string()
    .trim()
    .max(500)
    .refine((v) => !v || /^https?:\/\//i.test(v), "Must be a valid http/https URL")
    .nullable()
    .optional()
    .or(z.literal("")),
  is_urgent: z.boolean().default(false),
  scheduled_for: z.string().nullable().optional(),
  expires_at: z.string().nullable().optional(),
  attachment_url: safeAssetUrl.nullable().optional().or(z.literal("")),
  attachment_name: z.string().max(255).nullable().optional(),
  status: z.enum(["draft", "pending_approval", "approved", "published", "rejected", "archived"]).default("draft"),
});

export const offerSchema = z.object({
  id: z.string().optional(),
  title_ml: z.string().min(2).max(300),
  title_en: z.string().min(2).max(300),
  description_ml: z.string().min(2).max(4000),
  description_en: z.string().min(2).max(4000),
  eligibility_ml: z.string().min(2).max(2000),
  eligibility_en: z.string().min(2).max(2000),
  procedure_ml: z.string().min(2).max(4000),
  procedure_en: z.string().min(2).max(4000),
  start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  expiry_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  document_url: safeAssetUrl.nullable().optional().or(z.literal("")),
  document_name: z.string().max(255).nullable().optional(),
  external_url: z
    .string()
    .trim()
    .max(500)
    .refine((v) => !v || /^https?:\/\//i.test(v), "Must be a valid http/https URL")
    .nullable()
    .optional()
    .or(z.literal("")),
  status: z.enum(["draft", "pending_approval", "approved", "published", "rejected", "archived"]).default("draft"),
}).refine((data) => data.expiry_date >= data.start_date, {
  message: "Expiry date must be on or after start date",
  path: ["expiry_date"],
});

export const employeeSchema = z.object({
  id: z.string().optional(),
  name_ml: z.string().min(2).max(150),
  name_en: z.string().min(2).max(150),
  designation_id: z.string().min(1),
  designation_ml: z.string().min(1).max(150),
  designation_en: z.string().min(1).max(150),
  hierarchy_level: z.number().int().min(1).max(50),
  department_id: z.string().min(1),
  department_ml: z.string().min(1).max(150),
  department_en: z.string().min(1).max(150),
  responsibilities_ml: z.string().min(2).max(1000),
  responsibilities_en: z.string().min(2).max(1000),
  photo_url: safeAssetUrl.nullable().optional().or(z.literal("")),
  official_phone: z.string().max(40).nullable().optional(),
  official_email: z.string().email().nullable().optional().or(z.literal("")),
  display_order: z.number().int().min(1).max(999).default(10),
  is_archived: z.boolean().default(false),
  transfer_note_ml: z.string().max(300).nullable().optional(),
  transfer_note_en: z.string().max(300).nullable().optional(),
  status: z.enum(["draft", "pending_approval", "approved", "published", "rejected", "archived"]).default("draft"),
});

export const mediaSchema = z.object({
  id: z.string().optional(),
  category_id: z.string().min(1),
  category_ml: z.string().min(1),
  category_en: z.string().min(1),
  title_ml: z.string().min(2).max(200),
  title_en: z.string().min(2).max(200),
  description_ml: z.string().max(1000).default(""),
  description_en: z.string().max(1000).default(""),
  alt_ml: z.string().min(2).max(200),
  alt_en: z.string().min(2).max(200),
  file_url: safeAssetUrl.refine((v) => v.length >= 1, "File URL is required"),
  thumbnail_url: safeAssetUrl.refine((v) => v.length >= 1, "Thumbnail URL is required"),
  mime_type: z.string().max(100).default("image/jpeg").optional(),
  file_size_bytes: z.number().int().min(0).default(0).optional(),
  status: z.enum(["draft", "pending_approval", "approved", "published", "rejected", "archived"]).default("draft"),
});

export const videoSchema = z.object({
  id: z.string().optional(),
  category_id: z.string().min(1),
  category_ml: z.string().min(1),
  category_en: z.string().min(1),
  title_ml: z.string().min(2).max(200),
  title_en: z.string().min(2).max(200),
  description_ml: z.string().max(1000).default(""),
  description_en: z.string().max(1000).default(""),
  video_url: z
    .string()
    .trim()
    .max(500)
    .refine(
      (v) => /^https:\/\/.+/.test(v) || /^\/guides\/[a-z0-9-]+$/.test(v),
      "Must be an https:// embed URL or internal /guides/ identifier"
    ),
  thumbnail_url: safeAssetUrl.refine((v) => v.length >= 1, "Thumbnail URL is required"),
  duration_label: z.string().max(16).default("03:00"),
  status: z.enum(["draft", "pending_approval", "approved", "published", "rejected", "archived"]).default("draft"),
});

export const historySchema = z.object({
  id: z.string().optional(),
  year: z.number().int().min(1900).max(2100),
  title_ml: z.string().min(2).max(250),
  title_en: z.string().min(2).max(250),
  description_ml: z.string().min(2).max(3000),
  description_en: z.string().min(2).max(3000),
  achievement_ml: z.string().max(500).default(""),
  achievement_en: z.string().max(500).default(""),
  photo_url: safeAssetUrl.nullable().optional().or(z.literal("")),
  sort_order: z.number().int().min(1).max(999).default(10),
  status: z.enum(["draft", "pending_approval", "approved", "published", "rejected", "archived"]).default("draft"),
});

export const pageSchema = z.object({
  id: z.string().optional(),
  slug: z.string().min(1).max(100),
  title_ml: z.string().min(2).max(300),
  title_en: z.string().min(2).max(300),
  subtitle_ml: z.string().max(600).default(""),
  subtitle_en: z.string().max(600).default(""),
  body_ml: z.string().min(2).max(20000),
  body_en: z.string().min(2).max(20000),
  mission_ml: z.string().max(2000).optional(),
  mission_en: z.string().max(2000).optional(),
  vision_ml: z.string().max(2000).optional(),
  vision_en: z.string().max(2000).optional(),
  banner_image_url: safeAssetUrl.nullable().optional().or(z.literal("")),
  status: z.enum(["draft", "pending_approval", "approved", "published", "rejected", "archived"]).default("draft"),
});

export const officeSettingsSchema = z.object({
  office_name_ml: z.string().min(2).max(200),
  office_name_en: z.string().min(2).max(200),
  office_code: z.string().min(2).max(40),
  tagline_ml: z.string().min(2).max(300),
  tagline_en: z.string().min(2).max(300),
  logo_url: safeAssetUrl.nullable().optional().or(z.literal("")),
  address_ml: z.string().min(2).max(500),
  address_en: z.string().min(2).max(500),
  phone_primary: z.string().min(4).max(40),
  phone_emergency: z.string().min(3).max(40),
  email: z.string().email().max(255),
  working_hours_ml: z.string().min(2).max(300),
  working_hours_en: z.string().min(2).max(300),
  map_embed_url: z
    .string()
    .trim()
    .max(600)
    .refine((v) => !v || /^https:\/\//i.test(v), "Map URL must use https://")
    .nullable()
    .optional(),
  official_consumer_portal_url: z.string().url(),
  official_bill_payment_url: z.string().url(),
  official_complaint_url: z.string().url(),
});

export const portalUserSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(255),
  role: z.enum(["SUPER_ADMIN", "APPROVER", "EDITOR", "MEDIA_MANAGER"]),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128)
    .optional()
    .or(z.literal("")),
  mfa_enabled: z.boolean().default(false),
  is_active: z.boolean().default(true),
});

export const ALLOWED_UPLOAD_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "application/pdf",
]);

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

export function validateUploadSignature(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 4) return false;
  if (mimeType === "image/jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === "image/png") {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mimeType === "application/pdf") {
    return buffer.subarray(0, 4).toString("ascii") === "%PDF";
  }
  if (mimeType === "image/webp") {
    return (
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  if (mimeType === "image/avif") {
    return buffer.subarray(4, 8).toString("ascii") === "ftyp";
  }
  return false;
}
