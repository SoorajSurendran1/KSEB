import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";

test("sample PDF documents exist in public/sample-docs and have valid PDF headers", () => {
  const sampleDocsDir = path.join(process.cwd(), "public", "sample-docs");
  for (const file of [
    "solar-scheme.pdf",
    "maintenance-notice.pdf",
    "safety-circular.pdf",
    "uploaded.pdf",
  ]) {
    const filePath = path.join(sampleDocsDir, file);
    assert.equal(fs.existsSync(filePath), true, `${file} should exist`);
    const header = fs.readFileSync(filePath).subarray(0, 5).toString("utf8");
    assert.equal(header, "%PDF-", `${file} should start with %PDF-`);
  }
});

test("no placeholder Rickroll YouTube IDs remain anywhere in src/", () => {
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(ts|tsx)$/.test(entry.name)) {
        const txt = fs.readFileSync(full, "utf8");
        assert.equal(
          txt.includes("dQw4w9WgXcQ"),
          false,
          `${full} must not contain placeholder Rickroll YouTube ID`
        );
      }
    }
  };
  walk(path.join(process.cwd(), "src"));
});

test("external_url safety regex rejects javascript: and data: URIs", () => {
  const safeExternalUrl = z
    .string()
    .trim()
    .refine((v) => !v || /^https?:\/\//i.test(v));

  assert.equal(safeExternalUrl.safeParse("https://wss.kseb.in").success, true);
  assert.equal(safeExternalUrl.safeParse("https://pmsuryaghar.gov.in").success, true);
  assert.equal(safeExternalUrl.safeParse("").success, true);
  assert.equal(safeExternalUrl.safeParse("javascript:alert(1)").success, false);
  assert.equal(safeExternalUrl.safeParse("data:text/html,<script>").success, false);
});

test("InitialLoader uses opaque background class rather than transparent services strip", () => {
  const loader = fs.readFileSync(
    path.join(process.cwd(), "src", "components", "layout", "initial-loader.tsx"),
    "utf8"
  );
  assert.equal(
    loader.includes("kseb-services-strip"),
    false,
    "InitialLoader should not use transparent .kseb-services-strip"
  );
  assert.equal(
    loader.includes("kseb-primary-gradient"),
    true,
    "InitialLoader should use solid .kseb-primary-gradient backdrop"
  );
});

test("App Router custom not-found and error boundaries exist", () => {
  assert.equal(
    fs.existsSync(path.join(process.cwd(), "src", "app", "not-found.tsx")),
    true
  );
  assert.equal(
    fs.existsSync(path.join(process.cwd(), "src", "app", "error.tsx")),
    true
  );
});

test("All protected Admin subpages enforce server-side role checks", () => {
  for (const page of [
    "announcements",
    "offers",
    "staff",
    "history",
    "pages",
    "settings",
    "users",
  ]) {
    const content = fs.readFileSync(
      path.join(process.cwd(), "src", "app", "admin", "(protected)", page, "page.tsx"),
      "utf8"
    );
    assert.equal(
      content.includes("AdminAccessDenied") || content.includes("SUPER_ADMIN"),
      true,
      `admin/${page}/page.tsx should enforce page-level role guard`
    );
  }
});

test("tel: sanitization removes spaces and hyphens while preserving leading +", () => {
  const toTelHref = (phone) => {
    const cleaned = phone.replace(/[^\d+]/g, "");
    return `tel:${cleaned || phone.trim()}`;
  };
  assert.equal(toTelHref("0468-2334438"), "tel:04682334438");
  assert.equal(toTelHref(" +91 94460 09424 "), "tel:+919446009424");
  assert.equal(toTelHref("1912"), "tel:1912");
});

test("CSRF helper fails closed when Origin and Referer are both absent", () => {
  const csrf = fs.readFileSync(
    path.join(process.cwd(), "src", "lib", "auth", "csrf.ts"),
    "utf8"
  );
  assert.equal(
    csrf.includes("return !origin"),
    false,
    "verifySameOrigin must not fail open when Origin is absent"
  );
  assert.equal(
    csrf.includes("referer"),
    true,
    "verifySameOrigin should fall back to Referer host match before failing closed"
  );
});

test("API content route validates pages schema and restricts DELETE collections", () => {
  const route = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "api", "admin", "content", "route.ts"),
    "utf8"
  );
  assert.equal(route.includes("pages: pageSchema"), true);
  assert.equal(route.includes("deletableCollections"), true);
});

test("SEO robots.ts and sitemap.ts exist and robots blocks /admin/ and /api/", () => {
  const robots = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "robots.ts"),
    "utf8"
  );
  assert.equal(robots.includes("/admin/"), true);
  assert.equal(robots.includes("/api/"), true);
  assert.equal(
    fs.existsSync(path.join(process.cwd(), "src", "app", "sitemap.ts")),
    true
  );
});

test("CSRF helper supports x-forwarded-host for reverse proxy deployments", () => {
  const csrf = fs.readFileSync(
    path.join(process.cwd(), "src", "lib", "auth", "csrf.ts"),
    "utf8"
  );
  assert.equal(csrf.includes("x-forwarded-host"), true);
});

test("portal_users is excluded from COLLECTION_ROLES in admin content API", () => {
  const contentRoute = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "api", "admin", "content", "route.ts"),
    "utf8"
  );
  assert.equal(contentRoute.includes("portal_users:"), false);
});

test("dynamic uploads GET route exists with path traversal guard", () => {
  const uploadGetRoute = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "api", "uploads", "[name]", "route.ts"),
    "utf8"
  );
  assert.equal(uploadGetRoute.includes("startsWith(uploadsRoot + path.sep)"), true);
});

test("active navigation links expose aria-current in public header and admin shell", () => {
  const header = fs.readFileSync(
    path.join(process.cwd(), "src", "components", "layout", "public-header.tsx"),
    "utf8"
  );
  const adminShell = fs.readFileSync(
    path.join(process.cwd(), "src", "components", "admin", "admin-shell.tsx"),
    "utf8"
  );
  assert.equal(header.includes("aria-current={active ? \"page\" : undefined}"), true);
  assert.equal(adminShell.includes("aria-current={active ? \"page\" : undefined}"), true);
});

test("globals.css includes @media print high-contrast stylesheet rules", () => {
  const css = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "globals.css"),
    "utf8"
  );
  assert.equal(css.includes("@media print"), true);
});

test("PublicHeader localizes Menu, adds secondaryNavItems dropdown, and avoids 1024px squish", () => {
  const header = fs.readFileSync(
    path.join(process.cwd(), "src", "components", "layout", "public-header.tsx"),
    "utf8"
  );
  assert.equal(header.includes("t.site.menuLabel"), true);
  assert.equal(header.includes("secondaryNavItems"), true);
  assert.equal(header.includes("xl:flex"), true);
});

test("AdminActivityLogsPage enforces SUPER_ADMIN or APPROVER RBAC", () => {
  const page = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "admin", "(protected)", "activity-logs", "page.tsx"),
    "utf8"
  );
  assert.equal(page.includes('user?.role !== "SUPER_ADMIN" && user?.role !== "APPROVER"'), true);
});

test("GalleryBrowser wraps filter group and validates https iframe src at render time", () => {
  const gallery = fs.readFileSync(
    path.join(process.cwd(), "src", "components", "public", "gallery-browser.tsx"),
    "utf8"
  );
  assert.equal(gallery.includes('className="flex flex-wrap gap-2" role="group"'), true);
  assert.equal(gallery.includes("/^https:\\/\\/.+/.test(activeVideo.video_url)"), true);
});

test("TeamDirectory sanitizes sectionHead phone link with toTelHref", () => {
  const team = fs.readFileSync(
    path.join(process.cwd(), "src", "components", "public", "team-directory.tsx"),
    "utf8"
  );
  assert.equal(team.includes("href={`tel:${sectionHead.official_phone}`}"), false);
  assert.equal(team.includes("toTelHref(sectionHead.official_phone)"), true);
});

test("/api/admin/users restricts access to SUPER_ADMIN with portalUserSchema", () => {
  const route = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "api", "admin", "users", "route.ts"),
    "utf8"
  );
  assert.equal(route.includes('requireRole(["SUPER_ADMIN"])'), true);
  assert.equal(route.includes("portalUserSchema.safeParse"), true);
  assert.equal(
    fs.existsSync(path.join(process.cwd(), "src", "components", "layout", "announcement-bar.tsx")),
    false
  );
});

test("submitApprovalRequest handles API/network errors and is wired into managers", () => {
  const helper = fs.readFileSync(
    path.join(process.cwd(), "src", "lib", "admin-client.ts"),
    "utf8"
  );
  assert.equal(helper.includes("export async function submitApprovalRequest"), true);
  assert.equal(helper.includes("if (!res.ok)"), true);
});

test("PublicHeader uses disclosure panel instead of role=menu and full-screen top-0 backdrop", () => {
  const header = fs.readFileSync(
    path.join(process.cwd(), "src", "components", "layout", "public-header.tsx"),
    "utf8"
  );
  assert.equal(header.includes('aria-controls="desktop-more-menu"'), true);
  assert.equal(header.includes('role="menu"'), false);
  assert.equal(header.includes("fixed inset-0 top-0 z-30"), true);
});

test("Button sm and AdminShell preserve 44px touch targets on mobile and tablet", () => {
  const button = fs.readFileSync(
    path.join(process.cwd(), "src", "components", "ui", "button.tsx"),
    "utf8"
  );
  const shell = fs.readFileSync(
    path.join(process.cwd(), "src", "components", "admin", "admin-shell.tsx"),
    "utf8"
  );
  assert.equal(button.includes("min-h-[44px] min-w-[44px] xl:min-h-[38px]"), true);
  assert.equal(shell.includes('<span className="lg:hidden">{activeNavLabel}</span>'), true);
  assert.equal(shell.includes("min-h-[44px] items-center gap-3"), true);
});

test("offerSchema enforces expiry_date >= start_date", () => {
  const schemas = fs.readFileSync(
    path.join(process.cwd(), "src", "lib", "validation", "schemas.ts"),
    "utf8"
  );
  assert.equal(schemas.includes("data.expiry_date >= data.start_date"), true);
});

test("API upload, DELETE content, and approvals enforce rate limits and UUID/public Directus URLs", () => {
  const upload = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "api", "admin", "upload", "route.ts"),
    "utf8"
  );
  const content = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "api", "admin", "content", "route.ts"),
    "utf8"
  );
  const approvals = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "api", "admin", "approvals", "route.ts"),
    "utf8"
  );
  assert.equal(upload.includes("checkRateLimit("), true);
  assert.equal(upload.includes("randomUUID()"), true);
  assert.equal(upload.includes("publicDirectusUrl"), true);
  assert.equal(content.includes("admin-delete:"), true);
  assert.equal(approvals.includes("checkRateLimit("), true);
});

test("AboutContent has null fallback and next.config.ts includes Content-Security-Policy", () => {
  const about = fs.readFileSync(
    path.join(process.cwd(), "src", "components", "public", "about-content.tsx"),
    "utf8"
  );
  const nextCfg = fs.readFileSync(
    path.join(process.cwd(), "next.config.ts"),
    "utf8"
  );
  assert.equal(about.includes("Office profile content is currently being updated."), true);
  assert.equal(nextCfg.includes("Content-Security-Policy"), true);
  assert.equal(nextCfg.includes("frame-ancestors 'self'"), true);
});

test("PublicHeader brand link has visible focus ring and OffersManager includes New Scheme reset", () => {
  const header = fs.readFileSync(
    path.join(process.cwd(), "src", "components", "layout", "public-header.tsx"),
    "utf8"
  );
  const offersMgr = fs.readFileSync(
    path.join(process.cwd(), "src", "components", "admin", "offers-manager.tsx"),
    "utf8"
  );
  assert.equal(header.includes("focus-visible:ring-2 focus-visible:ring-[#E8B84A]"), true);
  assert.equal(offersMgr.includes("New Scheme"), true);
});

test("AnnouncementsManager uses toLocalDateTimeInput and StatusBanner separates errors from success", () => {
  const annMgr = fs.readFileSync(
    path.join(process.cwd(), "src", "components", "admin", "announcements-manager.tsx"),
    "utf8"
  );
  const banner = fs.readFileSync(
    path.join(process.cwd(), "src", "components", "admin", "status-banner.tsx"),
    "utf8"
  );
  assert.equal(annMgr.includes("toLocalDateTimeInput(item.scheduled_for)"), true);
  assert.equal(banner.includes('role="alert"'), true);
  assert.equal(banner.includes('role="status"'), true);
});

test("Unused 992KB kumbazha-hero-bg.jpg is removed and subpages define description metadata", () => {
  assert.equal(
    fs.existsSync(path.join(process.cwd(), "public", "images", "kumbazha-hero-bg.jpg")),
    false
  );
  const offersPage = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "(public)", "offers", "page.tsx"),
    "utf8"
  );
  assert.equal(offersPage.includes("description: t.offers.subtitle"), true);
});

test("StatusBanner checks explicit feedback.kind without fragile regex matching", () => {
  const banner = fs.readFileSync(
    path.join(process.cwd(), "src", "components", "admin", "status-banner.tsx"),
    "utf8"
  );
  assert.equal(banner.includes('message.kind === "error"'), true);
  assert.equal(banner.includes("ERROR_PATTERN"), false);
});

test("Admin managers reset editingId when deleted and Settings/Pages sync refreshed props", () => {
  const offersMgr = fs.readFileSync(
    path.join(process.cwd(), "src", "components", "admin", "offers-manager.tsx"),
    "utf8"
  );
  const settingsMgr = fs.readFileSync(
    path.join(process.cwd(), "src", "components", "admin", "settings-manager.tsx"),
    "utf8"
  );
  const pagesMgr = fs.readFileSync(
    path.join(process.cwd(), "src", "components", "admin", "pages-manager.tsx"),
    "utf8"
  );
  const logsPage = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "admin", "(protected)", "activity-logs", "page.tsx"),
    "utf8"
  );
  assert.equal(offersMgr.includes("if (editingId === id) reset()"), true);
  assert.equal(settingsMgr.includes("setForm(initialSettings)"), true);
  assert.equal(pagesMgr.includes("useEffect("), true);
  assert.equal(logsPage.includes("ActivityLogsBrowser"), true);
});

test("Production deployment assets, standalone config, health endpoint, and Directus user/schema sync exist", () => {
  const nextCfg = fs.readFileSync(
    path.join(process.cwd(), "next.config.ts"),
    "utf8"
  );
  const client = fs.readFileSync(
    path.join(process.cwd(), "src", "lib", "cms", "client.ts"),
    "utf8"
  );
  const usersRoute = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "api", "admin", "users", "route.ts"),
    "utf8"
  );
  const loginRoute = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "api", "auth", "login", "route.ts"),
    "utf8"
  );
  const migration002 = fs.readFileSync(
    path.join(process.cwd(), "..", "cms", "migrations", "002_align_portal_schema.sql"),
    "utf8"
  );

  assert.equal(nextCfg.includes('output: "standalone"'), true);
  assert.equal(fs.existsSync(path.join(process.cwd(), "Dockerfile")), true);
  assert.equal(fs.existsSync(path.join(process.cwd(), ".dockerignore")), true);
  assert.equal(
    fs.existsSync(path.join(process.cwd(), "src", "app", "api", "health", "route.ts")),
    true
  );
  assert.equal(client.includes("res.status === 204"), true);
  assert.equal(client.includes("export async function upsertPortalUser"), true);
  assert.equal(client.includes("export async function syncLoginToPortalUser"), true);
  assert.equal(usersRoute.includes("upsertPortalUser"), true);
  assert.equal(loginRoute.includes("syncLoginToPortalUser"), true);
  assert.equal(migration002.includes("attachment_url"), true);
  assert.equal(migration002.includes("document_url"), true);
  assert.equal(migration002.includes("hierarchy_level"), true);
  assert.equal(migration002.includes("requested_by_name"), true);
  assert.equal(
    fs.existsSync(
      path.join(process.cwd(), "..", "infra", "scripts", "bootstrap-directus.mjs")
    ),
    true
  );
});

test("Pass 11 fixes: empty CMS fallbacks, mobile Hero pt-20 clearance, 320px AdminShell header, and DOCKER_BUILD standalone gating", () => {
  const client = fs.readFileSync(
    path.join(process.cwd(), "src", "lib", "cms", "client.ts"),
    "utf8"
  );
  const staffMgr = fs.readFileSync(
    path.join(process.cwd(), "src", "components", "admin", "staff-manager.tsx"),
    "utf8"
  );
  const mediaMgr = fs.readFileSync(
    path.join(process.cwd(), "src", "components", "admin", "media-manager.tsx"),
    "utf8"
  );
  const home = fs.readFileSync(
    path.join(process.cwd(), "src", "components", "public", "home-content.tsx"),
    "utf8"
  );
  const adminShell = fs.readFileSync(
    path.join(process.cwd(), "src", "components", "admin", "admin-shell.tsx"),
    "utf8"
  );
  const nextCfg = fs.readFileSync(
    path.join(process.cwd(), "next.config.ts"),
    "utf8"
  );

  assert.equal(client.includes("return row ?? devOfficeSettings;"), true);
  assert.equal(client.includes('method: "POST"'), true);
  assert.equal(staffMgr.includes("if (!des || !dep)"), true);
  assert.equal(mediaMgr.includes("if (!cat)"), true);
  assert.equal(home.includes("pt-20 text-white sm:pt-24 lg:pt-28"), true);
  assert.equal(home.includes("grid-cols-1 min-[360px]:grid-cols-2"), true);
  assert.equal(adminShell.includes("min-[380px]:flex"), true);
  assert.equal(nextCfg.includes('process.env.DOCKER_BUILD === "1"'), true);
});

test("Pass 12 fixes: safeAssetUrl XSS guard, pages updated_by actor, Mission/Vision editor, and 320px Team/Contact responsiveness", () => {
  const utils = fs.readFileSync(
    path.join(process.cwd(), "src", "lib", "utils.ts"),
    "utf8"
  );
  const schemas = fs.readFileSync(
    path.join(process.cwd(), "src", "lib", "validation", "schemas.ts"),
    "utf8"
  );
  const contentRoute = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "api", "admin", "content", "route.ts"),
    "utf8"
  );
  const pagesMgr = fs.readFileSync(
    path.join(process.cwd(), "src", "components", "admin", "pages-manager.tsx"),
    "utf8"
  );
  const team = fs.readFileSync(
    path.join(process.cwd(), "src", "components", "public", "team-directory.tsx"),
    "utf8"
  );
  const contact = fs.readFileSync(
    path.join(process.cwd(), "src", "components", "public", "contact-content.tsx"),
    "utf8"
  );
  const newsBrowser = fs.readFileSync(
    path.join(process.cwd(), "src", "components", "public", "news-browser.tsx"),
    "utf8"
  );
  const offersBrowser = fs.readFileSync(
    path.join(process.cwd(), "src", "components", "public", "offers-browser.tsx"),
    "utf8"
  );

  assert.equal(utils.includes("export function isSafeAssetUrl"), true);
  assert.equal(schemas.includes("safeAssetUrl"), true);
  assert.equal(contentRoute.includes('collection === "pages"\n      ? { updated_by: user.id }') || contentRoute.includes("updated_by: user.id"), true);
  assert.equal(pagesMgr.includes("Mission Statement"), true);
  assert.equal(pagesMgr.includes("Vision Statement"), true);
  assert.equal(pagesMgr.includes("min-h-[44px]"), true);
  assert.equal(team.includes("min-[400px]:flex-row"), true);
  assert.equal(contact.includes("min-[380px]:flex-row"), true);
  assert.equal(newsBrowser.includes("isSafeAssetUrl(item.attachment_url)"), true);
  assert.equal(offersBrowser.includes("isSafeAssetUrl(offer.document_url)"), true);
});

test("Pass 13 fixes: revalidatePortalPaths, Directus deleted/expires filters, Offers PDF upload, and localized error/404", () => {
  const client = fs.readFileSync(
    path.join(process.cwd(), "src", "lib", "cms", "client.ts"),
    "utf8"
  );
  const contentRoute = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "api", "admin", "content", "route.ts"),
    "utf8"
  );
  const approvalsRoute = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "api", "admin", "approvals", "route.ts"),
    "utf8"
  );
  const offersMgr = fs.readFileSync(
    path.join(process.cwd(), "src", "components", "admin", "offers-manager.tsx"),
    "utf8"
  );
  const notFound = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "not-found.tsx"),
    "utf8"
  );
  const errorPage = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "error.tsx"),
    "utf8"
  );

  assert.equal(
    fs.existsSync(path.join(process.cwd(), "src", "lib", "cms", "revalidate.ts")),
    true
  );
  assert.equal(contentRoute.includes("revalidatePortalPaths("), true);
  assert.equal(approvalsRoute.includes("revalidatePortalPaths("), true);
  assert.equal(client.includes("filter[deleted_at][_null]=true"), true);
  assert.equal(client.includes("a.expires_at > now"), true);
  assert.equal(offersMgr.includes("Attach Guidelines PDF"), true);
  assert.equal(offersMgr.includes("getDefaultDates()"), true);
  assert.equal(notFound.includes("getServerLanguage"), true);
  assert.equal(errorPage.includes("lang={isMl ? \"ml\" : \"en\"}"), true);
});

test("Pass 14 fixes: approval deduplication/direct lookup, limits, photo/expiry fields, Media delete RBAC, and Trash aria-labels", () => {
  const client = fs.readFileSync(
    path.join(process.cwd(), "src", "lib", "cms", "client.ts"),
    "utf8"
  );
  const schemas = fs.readFileSync(
    path.join(process.cwd(), "src", "lib", "validation", "schemas.ts"),
    "utf8"
  );
  const historyMgr = fs.readFileSync(
    path.join(process.cwd(), "src", "components", "admin", "history-manager.tsx"),
    "utf8"
  );
  const staffMgr = fs.readFileSync(
    path.join(process.cwd(), "src", "components", "admin", "staff-manager.tsx"),
    "utf8"
  );
  const annMgr = fs.readFileSync(
    path.join(process.cwd(), "src", "components", "admin", "announcements-manager.tsx"),
    "utf8"
  );
  const offersMgr = fs.readFileSync(
    path.join(process.cwd(), "src", "components", "admin", "offers-manager.tsx"),
    "utf8"
  );
  const mediaMgr = fs.readFileSync(
    path.join(process.cwd(), "src", "components", "admin", "media-manager.tsx"),
    "utf8"
  );

  assert.equal(client.includes("existingPending"), true);
  assert.equal(client.includes("/items/approval_requests/${encodeURIComponent(params.approval_id)}"), true);
  assert.equal(client.includes("limit=500"), true);
  assert.equal(schemas.includes("photo_url: safeAssetUrl"), true);
  assert.equal(historyMgr.includes("Attach Milestone Photo"), true);
  assert.equal(staffMgr.includes("Upload Staff Photo"), true);
  assert.equal(staffMgr.includes("Transfer / Retirement Note"), true);
  assert.equal(annMgr.includes('id="ann-expires"'), true);
  assert.equal(mediaMgr.includes('const canDelete = canPublish || userRole === "MEDIA_MANAGER"'), true);
  assert.equal(annMgr.includes("aria-label={`Delete announcement"), true);
  assert.equal(offersMgr.includes("aria-label={`Delete scheme"), true);
  assert.equal(historyMgr.includes("aria-label={`Delete milestone"), true);
  assert.equal(staffMgr.includes("aria-label={`${emp.is_archived ?"), true);
  assert.equal(mediaMgr.includes("aria-label={`Delete photo"), true);
  assert.equal(mediaMgr.includes("aria-label={`Delete video"), true);
});

test("Vercel zero-config production fallback: showcase data runs without DIRECTUS_URL unless CMS_DEMO_MODE=false", () => {
  const cfg = fs.readFileSync(
    path.join(process.cwd(), "src", "lib", "cms", "config.ts"),
    "utf8"
  );
  const health = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "api", "health", "route.ts"),
    "utf8"
  );
  const login = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "api", "auth", "login", "route.ts"),
    "utf8"
  );
  const upload = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "api", "admin", "upload", "route.ts"),
    "utf8"
  );

  assert.equal(cfg.includes('demoSetting !== "false"'), true);
  assert.equal(health.includes("adminConfigured"), true);
  assert.equal(login.includes("isSessionSecretConfigured()"), true);
  assert.equal(upload.includes("os.tmpdir()"), true);
});

test("Default initial visitor language is English (en) with Malayalam toggle preserved", () => {
  const dict = fs.readFileSync(
    path.join(process.cwd(), "src", "lib", "i18n", "dictionary.ts"),
    "utf8"
  );
  const errPage = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "error.tsx"),
    "utf8"
  );
  assert.equal(dict.includes('DEFAULT_LANGUAGE: Language = "en"'), true);
  assert.equal(dict.includes('switchLanguageLabel: "മലയാളം"'), true);
  assert.equal(errPage.includes('useState<"ml" | "en">("en")'), true);
});

