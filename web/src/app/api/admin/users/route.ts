import { NextRequest, NextResponse } from "next/server";
import { verifySameOrigin } from "@/lib/auth/csrf";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { requireRole } from "@/lib/auth/session";
import { getCmsConfig } from "@/lib/cms/config";
import { getAllUsersAdmin, recordActivityLog, upsertPortalUser } from "@/lib/cms/client";
import { portalUserSchema } from "@/lib/validation/schemas";
import type { AdminUser } from "@/types/cms";

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const auth = await requireRole(["SUPER_ADMIN"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const rate = checkRateLimit(`admin-users:${auth.user.id}`, 30, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Rate limit exceeded. Retry in ${rate.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = portalUserSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation error", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const payload = parsed.data;
  const cfg = getCmsConfig();
  if (!cfg.useDevFallback && !payload.id && (!payload.password || payload.password.length < 8)) {
    return NextResponse.json(
      { error: "Initial password (minimum 8 characters) is required when creating a user" },
      { status: 400 }
    );
  }

  if (
    payload.id &&
    payload.id === auth.user.id &&
    (!payload.is_active || payload.role !== "SUPER_ADMIN")
  ) {
    return NextResponse.json(
      { error: "Cannot disable or demote your own active Super Admin account" },
      { status: 400 }
    );
  }

  const existingUsers = await getAllUsersAdmin();
  const duplicate = existingUsers.find(
    (u) =>
      u.email.toLowerCase() === payload.email.toLowerCase() &&
      u.id !== payload.id
  );
  if (duplicate) {
    return NextResponse.json(
      { error: "A user with this official email already exists" },
      { status: 409 }
    );
  }

  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";

  let saved: AdminUser;
  try {
    saved = await upsertPortalUser({
      id: payload.id,
      name: payload.name,
      email: payload.email,
      role: payload.role,
      password: payload.password || undefined,
      mfa_enabled: payload.mfa_enabled,
      is_active: payload.is_active,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save portal user" },
      { status: 502 }
    );
  }

  await recordActivityLog({
    actor_id: auth.user.id,
    actor_name: auth.user.name,
    actor_role: auth.user.role,
    action: payload.id ? "UPDATE_PORTAL_USER" : "CREATE_PORTAL_USER",
    entity_type: "portal_users",
    entity_id: saved.id,
    summary: `${payload.id ? "Updated" : "Added"} portal user ${saved.email} (${saved.role})`,
    ip_address: ip,
  });

  return NextResponse.json({ data: saved });
}
