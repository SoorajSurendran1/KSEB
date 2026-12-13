export type Language = "ml" | "en";

export type ContentStatus =
  | "draft"
  | "pending_approval"
  | "approved"
  | "published"
  | "rejected"
  | "archived";

export type UserRole =
  | "SUPER_ADMIN"
  | "EDITOR"
  | "APPROVER"
  | "MEDIA_MANAGER";

export interface BilingualText {
  ml: string;
  en: string;
}

export interface OfficeSettings {
  id: string;
  office_name_ml: string;
  office_name_en: string;
  office_code: string;
  tagline_ml: string;
  tagline_en: string;
  logo_url: string | null;
  address_ml: string;
  address_en: string;
  phone_primary: string;
  phone_emergency: string;
  email: string;
  working_hours_ml: string;
  working_hours_en: string;
  map_embed_url: string | null;
  official_consumer_portal_url: string;
  official_bill_payment_url: string;
  official_complaint_url: string;
  updated_at: string;
}

export interface PageContent {
  id: string;
  slug: string;
  title_ml: string;
  title_en: string;
  subtitle_ml: string;
  subtitle_en: string;
  body_ml: string;
  body_en: string;
  mission_ml?: string;
  mission_en?: string;
  vision_ml?: string;
  vision_en?: string;
  banner_image_url: string | null;
  status: ContentStatus;
  updated_at: string;
}

export type AnnouncementCategory =
  | "notice"
  | "power_outage"
  | "circular"
  | "office_update"
  | "safety";

export type AnnouncementSource = "section_custom" | "kseb_official";

export interface Announcement {
  id: string;
  title_ml: string;
  title_en: string;
  summary_ml: string;
  summary_en: string;
  body_ml: string;
  body_en: string;
  category: AnnouncementCategory;
  source_type?: AnnouncementSource;
  external_url?: string | null;
  is_urgent: boolean;
  published_at: string | null;
  scheduled_for: string | null;
  expires_at: string | null;
  attachment_url: string | null;
  attachment_name: string | null;
  status: ContentStatus;
  created_by: string;
  updated_at: string;
}

export type OfferLifecycle = "active" | "upcoming" | "expired";

export interface Offer {
  id: string;
  title_ml: string;
  title_en: string;
  description_ml: string;
  description_en: string;
  eligibility_ml: string;
  eligibility_en: string;
  procedure_ml: string;
  procedure_en: string;
  featured_image_url: string | null;
  document_url: string | null;
  document_name: string | null;
  external_url?: string | null;
  start_date: string;
  expiry_date: string;
  status: ContentStatus;
  created_by: string;
  updated_at: string;
}

export interface Department {
  id: string;
  name_ml: string;
  name_en: string;
  sort_order: number;
}

export interface StaffDesignation {
  id: string;
  title_ml: string;
  title_en: string;
  hierarchy_level: number;
}

export interface Employee {
  id: string;
  name_ml: string;
  name_en: string;
  designation_id: string;
  designation_ml: string;
  designation_en: string;
  hierarchy_level: number;
  department_id: string;
  department_ml: string;
  department_en: string;
  responsibilities_ml: string;
  responsibilities_en: string;
  photo_url: string | null;
  official_phone: string | null;
  official_email: string | null;
  display_order: number;
  is_archived: boolean;
  transfer_note_ml?: string | null;
  transfer_note_en?: string | null;
  status: ContentStatus;
  updated_at: string;
}

export interface GalleryCategory {
  id: string;
  slug: string;
  name_ml: string;
  name_en: string;
  sort_order: number;
}

export interface MediaAsset {
  id: string;
  category_id: string;
  category_ml: string;
  category_en: string;
  title_ml: string;
  title_en: string;
  description_ml: string;
  description_en: string;
  alt_ml: string;
  alt_en: string;
  file_url: string;
  thumbnail_url: string;
  mime_type: string;
  file_size_bytes: number;
  width: number;
  height: number;
  status: ContentStatus;
  deleted_at: string | null;
  created_at: string;
}

export interface VideoItem {
  id: string;
  category_id: string;
  category_ml: string;
  category_en: string;
  title_ml: string;
  title_en: string;
  description_ml: string;
  description_en: string;
  video_url: string;
  thumbnail_url: string;
  duration_label: string;
  status: ContentStatus;
  deleted_at: string | null;
  created_at: string;
}

export interface HistoryMilestone {
  id: string;
  year: number;
  title_ml: string;
  title_en: string;
  description_ml: string;
  description_en: string;
  achievement_ml: string;
  achievement_en: string;
  photo_url: string | null;
  sort_order: number;
  status: ContentStatus;
  updated_at: string;
}

export interface FaqItem {
  id: string;
  question_ml: string;
  question_en: string;
  answer_ml: string;
  answer_en: string;
  sort_order: number;
}

export interface ApprovalRequest {
  id: string;
  entity_type:
    | "announcement"
    | "offer"
    | "employee"
    | "media_asset"
    | "video"
    | "history_milestone"
    | "page";
  entity_id: string;
  entity_title: string;
  requested_by: string;
  requested_by_name: string;
  reviewed_by: string | null;
  reviewed_by_name: string | null;
  status: "pending" | "approved" | "rejected";
  review_notes: string | null;
  created_at: string;
  reviewed_at: string | null;
}

export interface ActivityLog {
  id: string;
  actor_id: string;
  actor_name: string;
  actor_role: UserRole;
  action: string;
  entity_type: string;
  entity_id: string;
  summary: string;
  ip_address: string;
  created_at: string;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  mfa_enabled: boolean;
  is_active: boolean;
  last_login_at: string | null;
  created_at: string;
}

export interface DashboardStats {
  totalAnnouncements: number;
  activeOffers: number;
  totalEmployees: number;
  galleryImages: number;
  totalVideos: number;
  pendingApprovals: number;
}
