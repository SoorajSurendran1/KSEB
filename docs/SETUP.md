# KSEB Office Digital Portal — Setup & Deployment Guide

## 1. Prerequisites
- **Node.js** `20+` (verified on `v24.18.0`) & **npm** `10+`
- **Docker & Docker Compose** (for PostgreSQL 16, Directus 11, and MinIO S3 storage in staging/production)

## 2. Backend Stack (PostgreSQL + Directus + MinIO)
1. Create `.env` in `infra/` with strong secrets:
   - `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`
   - `DIRECTUS_KEY`, `DIRECTUS_SECRET`, `DIRECTUS_ADMIN_EMAIL`, `DIRECTUS_ADMIN_PASSWORD`
   - `S3_ACCESS_KEY`, `S3_SECRET_KEY`, `S3_BUCKET`
2. Start services:
   ```bash
   cd infra
   docker compose up -d
   ```
   `cms/migrations/001_initial_schema.sql` is automatically applied on first PostgreSQL boot.
3. Optionally load development seed data:
   ```bash
   docker exec -i kseb_postgres psql -U kseb_cms -d kseb_portal < cms/seeds/001_seed_data.sql
   ```
4. Create a Directus static API token for the Next.js server in Directus Admin (`http://localhost:8055`).

## 3. Frontend & Admin Web App (`web/`)
1. Copy `web/.env.example` to `web/.env.local` and configure `DIRECTUS_URL`, `DIRECTUS_STATIC_TOKEN`, and `ADMIN_SESSION_SECRET` (>= 32 chars).
2. Install dependencies & run:
   ```bash
   cd web
   npm install
   npm run build
   npm run start
   ```
   For local development without Docker/Directus, leave `DIRECTUS_URL` unset and run `npm run dev` (uses isolated development seed data in `src/lib/cms/dev-seed.ts`).

## 4. Production HTTPS & Automated Backups
- Configure Nginx using `infra/nginx/kseb-portal.conf` with Let's Encrypt TLS certificates.
- Schedule `infra/scripts/backup-db.sh` via cron (e.g. daily at 02:00) and verify regularly with `infra/scripts/restore-test.sh`.
