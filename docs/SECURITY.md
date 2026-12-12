# KSEB Office Digital Portal — Security & Testing Documentation

## 1. Role-Based Access Control (RBAC)
All permissions are enforced **server-side** in `src/lib/auth/session.ts` and `src/app/api/admin/*`:

| Role | Create/Edit Drafts | Upload Media | Submit for Approval | Approve / Publish | Delete Content | Manage Users & Settings |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **SUPER_ADMIN** | Yes | Yes | Yes | Yes | Yes | Yes |
| **APPROVER** | Yes | Yes | Yes | Yes | Yes | No |
| **EDITOR** | Yes | Yes | Yes | No | No | No |
| **MEDIA_MANAGER** | Media/Videos only | Yes | Media/Videos only | No | Media/Videos only | No |

## 2. Implemented Security Controls
- **Signed HttpOnly Session Cookies**: HMAC-SHA256 signed session tokens (`kseb_admin_session`) with `HttpOnly`, `SameSite=Lax`, and `Secure` in production.
- **MFA Support**: Optional TOTP 6-digit verification (`otpauth`) during `/api/auth/login`.
- **CSRF Protection**: Same-origin `Origin` / `Host` verification (`verifySameOrigin`) on all state-changing API routes.
- **Rate Limiting**: Sliding-window rate limiting on `/api/auth/login` (10 req/min/IP) and `/api/admin/content` (60 req/min/IP).
- **Input & Upload Validation**: Strict Zod schemas for every payload; upload handler enforces `<= 10 MB`, allowlisted MIME types (`JPEG`, `PNG`, `WebP`, `AVIF`, `PDF`), and magic-byte header verification.
- **Security Headers**: `Strict-Transport-Security`, `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy`.
- **Audit Logging**: All logins, content mutations, file uploads, and approval decisions are recorded in `activity_logs`.

## 3. Verification Checklist
- [x] `npm run build` and TypeScript strict check
- [x] `npm run lint`
- [ ] Run `infra/scripts/restore-test.sh` against staging PostgreSQL backup
- [ ] Run Lighthouse & WCAG 2.2 AA audit on staging URL across 320px–1920px viewports
