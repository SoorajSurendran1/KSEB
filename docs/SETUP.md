# KSEB Office Digital Portal — Setup & Deployment Guide

## 1. Prerequisites
- **Node.js** `20+` (verified on `v24.18.0`) & **npm** `10+`
- **Docker & Docker Compose** (for PostgreSQL 16, Directus 11, MinIO S3 storage, and containerized Next.js)

## 2. Backend Stack (PostgreSQL + Directus + MinIO)
1. Copy `infra/.env.example` to `infra/.env` and replace all placeholder secrets:
   - `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`
   - `DIRECTUS_KEY`, `DIRECTUS_SECRET`, `DIRECTUS_ADMIN_EMAIL`, `DIRECTUS_ADMIN_PASSWORD`, `DIRECTUS_PUBLIC_URL`
   - `S3_ACCESS_KEY`, `S3_SECRET_KEY`, `S3_BUCKET`
2. Start backend services:
   ```bash
   cd infra
   docker compose up -d
   ```
   `cms/migrations/001_initial_schema.sql` and `002_align_portal_schema.sql` are automatically applied on first PostgreSQL boot.
   If upgrading an existing database created before `002_align_portal_schema.sql`, apply it once:
   ```bash
   docker exec -i kseb_postgres psql -U kseb_cms -d kseb_portal < cms/migrations/002_align_portal_schema.sql
   ```
3. Optionally load initial office seed data (safe to run once or re-run):
   ```bash
   docker exec -i kseb_postgres psql -U kseb_cms -d kseb_portal < cms/seeds/001_seed_data.sql
   ```
4. Bootstrap Directus collections, roles, and generate a static API token in one command:
   ```bash
   DIRECTUS_ADMIN_EMAIL=admin@kseb.local DIRECTUS_ADMIN_PASSWORD=your-password node infra/scripts/bootstrap-directus.mjs
   ```
   Copy the printed `DIRECTUS_STATIC_TOKEN` into `infra/.env` (or `web/.env.local`).

## 3. Frontend & Admin Web App (`web/`)
### Option A — Full-Stack Docker Compose
1. Set `DIRECTUS_STATIC_TOKEN`, `ADMIN_SESSION_SECRET` (>= 32 chars), `NEXT_PUBLIC_SITE_URL`, and `NEXT_PUBLIC_DIRECTUS_URL` in `infra/.env`.
2. Build and launch the Next.js container alongside Directus:
   ```bash
   cd infra
   docker compose --profile app up -d --build
   ```

### Option B — Direct Node.js / Host Run
1. Copy `web/.env.example` to `web/.env.local` and configure `NEXT_PUBLIC_SITE_URL`, `DIRECTUS_URL`, `NEXT_PUBLIC_DIRECTUS_URL`, `DIRECTUS_STATIC_TOKEN`, and `ADMIN_SESSION_SECRET` (>= 32 chars).
2. Install dependencies & run:
   ```bash
   cd web
   npm ci
   npm run build
   npm run start
   ```
   For demo/preview hosting without Docker/Directus, set `CMS_DEMO_MODE=true` and `ADMIN_SESSION_SECRET` (>= 32 chars). For local development without Directus, leave `DIRECTUS_URL` unset and run `npm run dev` (uses isolated development seed data in `src/lib/cms/dev-seed.ts`).

## 4. Health Checks, Production HTTPS & Automated Backups
- Health endpoint: `GET /api/health` (add `?deep=1` to also verify Directus reachability).
- Configure Nginx using `infra/nginx/kseb-portal.conf` with your domain and Let's Encrypt TLS certificates.
- Schedule `infra/scripts/backup-db.sh` via cron (e.g. daily at 02:00) and verify regularly with `infra/scripts/restore-test.sh`.
