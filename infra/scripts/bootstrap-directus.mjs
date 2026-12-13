#!/usr/bin/env node
/**
 * Bootstrap Directus 11 for the KSEB Office Digital Portal.
 * - Verifies Directus health
 * - Logs in as the Directus bootstrap Administrator
 * - Registers all PostgreSQL portal tables in Directus (PATCH/POST /collections)
 * - Ensures portal roles (APPROVER, EDITOR, MEDIA_MANAGER) exist in Directus
 * - Ensures a static API token exists on the Administrator account for Next.js
 */
import crypto from "node:crypto";

const DIRECTUS_URL = (process.env.DIRECTUS_URL || "http://localhost:8055").replace(/\/+$/, "");
const ADMIN_EMAIL = process.env.DIRECTUS_ADMIN_EMAIL || "admin@kseb.local";
const ADMIN_PASSWORD = process.env.DIRECTUS_ADMIN_PASSWORD;

if (!ADMIN_PASSWORD) {
  console.error("Error: Set DIRECTUS_ADMIN_PASSWORD in your environment before running bootstrap.");
  process.exit(1);
}

const PORTAL_COLLECTIONS = [
  "roles",
  "permissions",
  "portal_users",
  "office_settings",
  "pages",
  "documents",
  "announcements",
  "offers",
  "departments",
  "staff_designations",
  "employees",
  "gallery_categories",
  "media_assets",
  "videos",
  "history_milestones",
  "faqs",
  "approval_requests",
  "activity_logs",
];

const PORTAL_ROLES = ["APPROVER", "EDITOR", "MEDIA_MANAGER"];

async function request(path, options = {}, token) {
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${DIRECTUS_URL}${path}`, { ...options, headers });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }
  return { ok: res.ok, status: res.status, data: json?.data, raw: text };
}

async function main() {
  console.log(`Checking Directus health at ${DIRECTUS_URL}...`);
  const health = await request("/server/health");
  if (!health.ok) {
    throw new Error(`Directus health check failed (${health.status}): ${health.raw}`);
  }

  console.log(`Signing in as ${ADMIN_EMAIL}...`);
  const auth = await request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
  });
  if (!auth.ok || !auth.data?.access_token) {
    throw new Error(`Directus admin login failed (${auth.status}): ${auth.raw}`);
  }
  const accessToken = auth.data.access_token;

  // 1. Register / expose all SQL tables in Directus
  const existingRes = await request("/collections", {}, accessToken);
  if (!existingRes.ok) {
    throw new Error(`Failed to inspect Directus collections (${existingRes.status})`);
  }
  const existingMap = new Map(
    (existingRes.data || []).map((c) => [c.collection, c])
  );

  for (const collection of PORTAL_COLLECTIONS) {
    const existing = existingMap.get(collection);
    if (existing && existing.meta) {
      console.log(`  [ok] collection '${collection}' already configured`);
      continue;
    }
    if (existing && !existing.meta) {
      const patched = await request(
        `/collections/${collection}`,
        {
          method: "PATCH",
          body: JSON.stringify({ meta: { hidden: false, singleton: false } }),
        },
        accessToken
      );
      console.log(
        patched.ok
          ? `  [configured] collection '${collection}'`
          : `  [warn] could not patch '${collection}' (${patched.status})`
      );
      continue;
    }

    const created = await request(
      "/collections",
      {
        method: "POST",
        body: JSON.stringify({
          collection,
          meta: { hidden: false, singleton: false },
        }),
      },
      accessToken
    );
    console.log(
      created.ok
        ? `  [created] collection '${collection}'`
        : `  [warn] could not register '${collection}' (${created.status}: ${created.raw})`
    );
  }

  // 2. Ensure portal roles exist in Directus
  const rolesRes = await request("/roles?fields=id,name", {}, accessToken);
  const existingRoleNames = new Set(
    (rolesRes.data || []).map((r) => String(r.name || "").toUpperCase())
  );
  for (const roleName of PORTAL_ROLES) {
    if (existingRoleNames.has(roleName)) {
      console.log(`  [ok] role '${roleName}' already exists`);
      continue;
    }
    const createdRole = await request(
      "/roles",
      {
        method: "POST",
        body: JSON.stringify({
          name: roleName,
          description: `KSEB Portal ${roleName} role`,
        }),
      },
      accessToken
    );
    console.log(
      createdRole.ok
        ? `  [created] role '${roleName}'`
        : `  [warn] could not create role '${roleName}' (${createdRole.status})`
    );
  }

  // 3. Ensure static token exists for Next.js server
  const meRes = await request("/users/me?fields=id,email,token", {}, accessToken);
  let staticToken = meRes.data?.token;
  if (!staticToken) {
    staticToken = `kseb_${crypto.randomBytes(24).toString("base64url")}`;
    const patchMe = await request(
      "/users/me",
      { method: "PATCH", body: JSON.stringify({ token: staticToken }) },
      accessToken
    );
    if (!patchMe.ok) {
      throw new Error(`Failed to persist Directus static token (${patchMe.status})`);
    }
    console.log("\nGenerated new DIRECTUS_STATIC_TOKEN for Next.js:");
  } else {
    console.log("\nExisting DIRECTUS_STATIC_TOKEN found for admin account:");
  }
  console.log(`DIRECTUS_STATIC_TOKEN=${staticToken}`);
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
