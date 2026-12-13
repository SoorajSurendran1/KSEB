-- KSEB Office Digital Portal — Idempotent Upgrade Migration (002)
-- Aligns existing databases created from early 001_initial_schema.sql with
-- the Next.js Admin API, Directus collections, and Zod payloads.

-- 1. portal_users: support Directus sync, string role column, nullable role_id/password_hash
ALTER TABLE portal_users
  ADD COLUMN IF NOT EXISTS role VARCHAR(32) NOT NULL DEFAULT 'EDITOR',
  ADD COLUMN IF NOT EXISTS directus_user_id UUID;

ALTER TABLE portal_users
  ALTER COLUMN role_id DROP NOT NULL,
  ALTER COLUMN password_hash SET DEFAULT '',
  ALTER COLUMN password_hash DROP NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'portal_users_role_check'
  ) THEN
    ALTER TABLE portal_users
      ADD CONSTRAINT portal_users_role_check
      CHECK (role IN ('SUPER_ADMIN', 'EDITOR', 'APPROVER', 'MEDIA_MANAGER'));
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_portal_users_role_code ON portal_users(role);

-- 2. announcements & offers: direct attachment/document URL & name + created_by flexibility
ALTER TABLE announcements
  ADD COLUMN IF NOT EXISTS attachment_url TEXT,
  ADD COLUMN IF NOT EXISTS attachment_name VARCHAR(255),
  DROP CONSTRAINT IF EXISTS announcements_created_by_fkey;

ALTER TABLE offers
  ADD COLUMN IF NOT EXISTS document_url TEXT,
  ADD COLUMN IF NOT EXISTS document_name VARCHAR(255),
  DROP CONSTRAINT IF EXISTS offers_created_by_fkey;

-- 3. pages, documents, history_milestones, activity_logs: created_by / actor_id columns without blocking FKs
ALTER TABLE pages DROP CONSTRAINT IF EXISTS pages_updated_by_fkey;
ALTER TABLE documents DROP CONSTRAINT IF EXISTS documents_uploaded_by_fkey;
ALTER TABLE history_milestones ADD COLUMN IF NOT EXISTS created_by UUID;
ALTER TABLE activity_logs DROP CONSTRAINT IF EXISTS activity_logs_actor_id_fkey;

-- 4. employees: flat denormalized columns queried/written by Next.js + optional FK constraints
ALTER TABLE employees
  ADD COLUMN IF NOT EXISTS designation_ml TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS designation_en TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS hierarchy_level INT NOT NULL DEFAULT 10,
  ADD COLUMN IF NOT EXISTS department_ml TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS department_en TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS created_by UUID;

ALTER TABLE employees
  ALTER COLUMN designation_id DROP NOT NULL,
  ALTER COLUMN department_id DROP NOT NULL;

DROP INDEX IF EXISTS idx_employees_hierarchy;
CREATE INDEX IF NOT EXISTS idx_employees_hierarchy
  ON employees(is_archived, hierarchy_level, display_order)
  WHERE deleted_at IS NULL;

-- 5. media_assets & videos: category_ml/en, safe defaults for mime_type & file_size_bytes
ALTER TABLE media_assets
  ADD COLUMN IF NOT EXISTS category_ml TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS category_en TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS created_by UUID,
  DROP CONSTRAINT IF EXISTS media_assets_uploaded_by_fkey;

ALTER TABLE media_assets
  ALTER COLUMN category_id DROP NOT NULL,
  ALTER COLUMN mime_type SET DEFAULT 'image/jpeg',
  ALTER COLUMN file_size_bytes SET DEFAULT 0;

ALTER TABLE videos
  ADD COLUMN IF NOT EXISTS category_ml TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS category_en TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS created_by UUID,
  DROP CONSTRAINT IF EXISTS videos_uploaded_by_fkey;

ALTER TABLE videos
  ALTER COLUMN category_id DROP NOT NULL;

-- 6. approval_requests: actor display names + updated_at + Directus user compatibility
ALTER TABLE approval_requests
  ADD COLUMN IF NOT EXISTS requested_by_name VARCHAR(150) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS reviewed_by_name VARCHAR(150),
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  DROP CONSTRAINT IF EXISTS approval_requests_requested_by_fkey,
  DROP CONSTRAINT IF EXISTS approval_requests_reviewed_by_fkey;
