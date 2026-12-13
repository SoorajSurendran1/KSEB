-- KSEB Office Digital Portal — Normalized PostgreSQL Schema (Phase 3)
-- Requires PostgreSQL 14+ with pgcrypto for gen_random_uuid()

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- 1. RBAC: Roles, Permissions & Portal Users
-- ============================================================
CREATE TABLE IF NOT EXISTS roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(32) NOT NULL UNIQUE CHECK (code IN ('SUPER_ADMIN', 'EDITOR', 'APPROVER', 'MEDIA_MANAGER')),
  name VARCHAR(100) NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  resource VARCHAR(64) NOT NULL,
  action VARCHAR(32) NOT NULL CHECK (action IN ('create', 'read', 'update', 'delete', 'approve', 'publish')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (role_id, resource, action)
);

CREATE TABLE IF NOT EXISTS portal_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role_id UUID NOT NULL REFERENCES roles(id) ON DELETE RESTRICT,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  mfa_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  mfa_secret_encrypted TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  last_login_at TIMESTAMPTZ,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_portal_users_role ON portal_users(role_id);
CREATE INDEX idx_portal_users_email ON portal_users(email) WHERE deleted_at IS NULL;

-- ============================================================
-- 2. Office Settings & Static Pages
-- ============================================================
CREATE TABLE IF NOT EXISTS office_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  office_name_ml TEXT NOT NULL,
  office_name_en TEXT NOT NULL,
  office_code VARCHAR(40) NOT NULL,
  tagline_ml TEXT NOT NULL,
  tagline_en TEXT NOT NULL,
  logo_url TEXT,
  address_ml TEXT NOT NULL,
  address_en TEXT NOT NULL,
  phone_primary VARCHAR(40) NOT NULL,
  phone_emergency VARCHAR(40) NOT NULL,
  email VARCHAR(255) NOT NULL,
  working_hours_ml TEXT NOT NULL,
  working_hours_en TEXT NOT NULL,
  map_embed_url TEXT,
  official_consumer_portal_url TEXT NOT NULL,
  official_bill_payment_url TEXT NOT NULL,
  official_complaint_url TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(80) NOT NULL UNIQUE,
  title_ml TEXT NOT NULL,
  title_en TEXT NOT NULL,
  subtitle_ml TEXT,
  subtitle_en TEXT,
  body_ml TEXT NOT NULL,
  body_en TEXT NOT NULL,
  mission_ml TEXT,
  mission_en TEXT,
  vision_ml TEXT,
  vision_en TEXT,
  banner_image_url TEXT,
  status VARCHAR(24) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'pending_approval', 'approved', 'published', 'rejected', 'archived')),
  updated_by UUID REFERENCES portal_users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 3. Documents (Reusable PDF / Circular attachments)
-- ============================================================
CREATE TABLE IF NOT EXISTS documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title_ml TEXT NOT NULL,
  title_en TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  mime_type VARCHAR(120) NOT NULL DEFAULT 'application/pdf',
  file_size_bytes BIGINT NOT NULL DEFAULT 0,
  uploaded_by UUID REFERENCES portal_users(id),
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 4. Announcements & Offers
-- ============================================================
CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title_ml TEXT NOT NULL,
  title_en TEXT NOT NULL,
  summary_ml TEXT NOT NULL,
  summary_en TEXT NOT NULL,
  body_ml TEXT NOT NULL,
  body_en TEXT NOT NULL,
  category VARCHAR(32) NOT NULL CHECK (category IN ('notice', 'power_outage', 'circular', 'office_update', 'safety')),
  source_type VARCHAR(24) NOT NULL DEFAULT 'section_custom' CHECK (source_type IN ('section_custom', 'kseb_official')),
  external_url TEXT,
  is_urgent BOOLEAN NOT NULL DEFAULT FALSE,
  published_at TIMESTAMPTZ,
  scheduled_for TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  document_id UUID REFERENCES documents(id) ON DELETE SET NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'pending_approval', 'approved', 'published', 'rejected', 'archived')),
  created_by UUID REFERENCES portal_users(id),
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_announcements_status_pub ON announcements(status, published_at DESC) WHERE deleted_at IS NULL;

CREATE TABLE IF NOT EXISTS offers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title_ml TEXT NOT NULL,
  title_en TEXT NOT NULL,
  description_ml TEXT NOT NULL,
  description_en TEXT NOT NULL,
  eligibility_ml TEXT NOT NULL,
  eligibility_en TEXT NOT NULL,
  procedure_ml TEXT NOT NULL,
  procedure_en TEXT NOT NULL,
  featured_image_url TEXT,
  document_id UUID REFERENCES documents(id) ON DELETE SET NULL,
  external_url TEXT,
  start_date DATE NOT NULL,
  expiry_date DATE NOT NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'pending_approval', 'approved', 'published', 'rejected', 'archived')),
  created_by UUID REFERENCES portal_users(id),
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_offers_dates ON offers(status, start_date, expiry_date) WHERE deleted_at IS NULL;

-- ============================================================
-- 5. Staff Hierarchy (Departments, Designations, Employees)
-- ============================================================
CREATE TABLE IF NOT EXISTS departments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name_ml TEXT NOT NULL,
  name_en TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 10,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS staff_designations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title_ml TEXT NOT NULL,
  title_en TEXT NOT NULL,
  hierarchy_level INT NOT NULL DEFAULT 10,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS employees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name_ml TEXT NOT NULL,
  name_en TEXT NOT NULL,
  designation_id UUID NOT NULL REFERENCES staff_designations(id) ON DELETE RESTRICT,
  department_id UUID NOT NULL REFERENCES departments(id) ON DELETE RESTRICT,
  responsibilities_ml TEXT NOT NULL,
  responsibilities_en TEXT NOT NULL,
  photo_url TEXT,
  official_phone VARCHAR(40),
  official_email VARCHAR(255),
  display_order INT NOT NULL DEFAULT 10,
  is_archived BOOLEAN NOT NULL DEFAULT FALSE,
  transfer_note_ml TEXT,
  transfer_note_en TEXT,
  status VARCHAR(24) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'pending_approval', 'approved', 'published', 'rejected', 'archived')),
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_employees_hierarchy ON employees(is_archived, display_order) WHERE deleted_at IS NULL;

-- ============================================================
-- 6. Gallery (Categories, Media Assets, Videos)
-- ============================================================
CREATE TABLE IF NOT EXISTS gallery_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(64) NOT NULL UNIQUE,
  name_ml TEXT NOT NULL,
  name_en TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 10,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS media_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES gallery_categories(id) ON DELETE RESTRICT,
  title_ml TEXT NOT NULL,
  title_en TEXT NOT NULL,
  description_ml TEXT,
  description_en TEXT,
  alt_ml TEXT NOT NULL,
  alt_en TEXT NOT NULL,
  file_url TEXT NOT NULL,
  thumbnail_url TEXT NOT NULL,
  mime_type VARCHAR(100) NOT NULL,
  file_size_bytes BIGINT NOT NULL,
  width INT NOT NULL DEFAULT 0,
  height INT NOT NULL DEFAULT 0,
  status VARCHAR(24) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'pending_approval', 'approved', 'published', 'rejected', 'archived')),
  uploaded_by UUID REFERENCES portal_users(id),
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS videos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES gallery_categories(id) ON DELETE RESTRICT,
  title_ml TEXT NOT NULL,
  title_en TEXT NOT NULL,
  description_ml TEXT,
  description_en TEXT,
  video_url TEXT NOT NULL,
  thumbnail_url TEXT NOT NULL,
  duration_label VARCHAR(16) NOT NULL DEFAULT '00:00',
  status VARCHAR(24) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'pending_approval', 'approved', 'published', 'rejected', 'archived')),
  uploaded_by UUID REFERENCES portal_users(id),
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 7. Office History & FAQs
-- ============================================================
CREATE TABLE IF NOT EXISTS history_milestones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  year INT NOT NULL,
  title_ml TEXT NOT NULL,
  title_en TEXT NOT NULL,
  description_ml TEXT NOT NULL,
  description_en TEXT NOT NULL,
  achievement_ml TEXT,
  achievement_en TEXT,
  photo_url TEXT,
  sort_order INT NOT NULL DEFAULT 10,
  status VARCHAR(24) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'pending_approval', 'approved', 'published', 'rejected', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS faqs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_ml TEXT NOT NULL,
  question_en TEXT NOT NULL,
  answer_ml TEXT NOT NULL,
  answer_en TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 10,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 8. Approval Workflow & Audit Logs
-- ============================================================
CREATE TABLE IF NOT EXISTS approval_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type VARCHAR(40) NOT NULL,
  entity_id UUID NOT NULL,
  entity_title TEXT NOT NULL,
  requested_by UUID NOT NULL REFERENCES portal_users(id),
  reviewed_by UUID REFERENCES portal_users(id),
  status VARCHAR(24) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  review_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ
);

CREATE INDEX idx_approval_requests_status ON approval_requests(status, created_at DESC);

CREATE TABLE IF NOT EXISTS activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES portal_users(id),
  actor_name VARCHAR(150) NOT NULL,
  actor_role VARCHAR(32) NOT NULL,
  action VARCHAR(64) NOT NULL,
  entity_type VARCHAR(40) NOT NULL,
  entity_id TEXT NOT NULL,
  summary TEXT NOT NULL,
  ip_address VARCHAR(64) NOT NULL DEFAULT '0.0.0.0',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_activity_logs_created ON activity_logs(created_at DESC);
