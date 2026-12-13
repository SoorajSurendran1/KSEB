import { NextRequest, NextResponse } from "next/server";
import { verifySameOrigin } from "@/lib/auth/csrf";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { requireRole } from "@/lib/auth/session";
import {
  createOrUpdateEntity,
  deleteEntity,
  recordActivityLog,
  updateOfficeSettings,
} from "@/lib/cms/client";
import { revalidatePortalPaths } from "@/lib/cms/revalidate";
import {
  announcementSchema,
  employeeSchema,
  historySchema,
  mediaSchema,
  offerSchema,
  officeSettingsSchema,
  pageSchema,
  videoSchema,
} from "@/lib/validation/schemas";
import type { ContentStatus, UserRole } from "@/types/cms";

const COLLECTION_ROLES: Record<string, UserRole[]> = {
  announcements: ["SUPER_ADMIN", "EDITOR", "APPROVER"],
  offers: ["SUPER_ADMIN", "EDITOR", "APPROVER"],
  employees: ["SUPER_ADMIN", "EDITOR", "APPROVER"],
  history_milestones: ["SUPER_ADMIN", "EDITOR", "APPROVER"],
  pages: ["SUPER_ADMIN", "EDITOR", "APPROVER"],
  media_assets: ["SUPER_ADMIN", "EDITOR", "APPROVER", "MEDIA_MANAGER"],
  videos: ["SUPER_ADMIN", "EDITOR", "APPROVER", "MEDIA_MANAGER"],
  office_settings: ["SUPER_ADMIN"],
};

function canPublishDirectly(role: UserRole): boolean {
  return role === "SUPER_ADMIN" || role === "APPROVER";
}

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
  const rate = checkRateLimit(`admin-write:${ip}`, 60, 60_000);
  if (!rate.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  let body: { collection?: string; data?: Record<string, unknown> };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const collection = body.collection;
  if (!collection || !COLLECTION_ROLES[collection]) {
    return NextResponse.json({ error: "Unknown collection" }, { status: 400 });
  }

  const auth = await requireRole(COLLECTION_ROLES[collection]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { user } = auth;
  const raw = body.data ?? {};

  // Server-side enforcement: Editors and Media Managers cannot publish directly
  if (
    raw.status === "published" &&
    !canPublishDirectly(user.role)
  ) {
    return NextResponse.json(
      { error: "Only Approvers or Super Admins can publish official content. Submit for approval instead." },
      { status: 403 }
    );
  }

  if (collection === "office_settings") {
    const parsed = officeSettingsSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Validation failed" }, { status: 400 });
    }
    const updated = await updateOfficeSettings(parsed.data);
    await recordActivityLog({
      actor_id: user.id,
      actor_name: user.name,
      actor_role: user.role,
      action: "UPDATE_SETTINGS",
      entity_type: "office_settings",
      entity_id: updated.id,
      summary: "Updated office settings",
      ip_address: ip,
    });
    revalidatePortalPaths("office_settings");
    return NextResponse.json({ data: updated });
  }

  const schemaMap = {
    announcements: announcementSchema,
    offers: offerSchema,
    employees: employeeSchema,
    media_assets: mediaSchema,
    videos: videoSchema,
    history_milestones: historySchema,
    pages: pageSchema,
  } as const;

  let validatedData: Record<string, unknown> = raw;
  if (collection in schemaMap) {
    const validator = schemaMap[collection as keyof typeof schemaMap];
    const parsed = validator.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Validation failed" },
        { status: 400 }
      );
    }
    validatedData = parsed.data as Record<string, unknown>;
  }

  if (
    collection === "announcements" &&
    (validatedData.status as ContentStatus) === "published" &&
    !validatedData.published_at
  ) {
    validatedData.published_at = new Date().toISOString();
  }

  const auditActorPatch =
    collection === "pages"
      ? { updated_by: user.id }
      : { created_by: validatedData.created_by ?? user.id };

  const saved = await createOrUpdateEntity<{ id: string } & Record<string, unknown>>(
    collection as
      | "announcements"
      | "offers"
      | "employees"
      | "media_assets"
      | "videos"
      | "history_milestones"
      | "pages"
      | "portal_users",
    {
      ...validatedData,
      ...auditActorPatch,
    }
  );

  await recordActivityLog({
    actor_id: user.id,
    actor_name: user.name,
    actor_role: user.role,
    action: raw.id ? `UPDATE_${collection.toUpperCase()}` : `CREATE_${collection.toUpperCase()}`,
    entity_type: collection,
    entity_id: saved.id,
    summary: `${raw.id ? "Updated" : "Created"} ${collection} record`,
    ip_address: ip,
  });

  revalidatePortalPaths(collection);
  return NextResponse.json({ data: saved });
}

export async function DELETE(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const auth = await requireRole(["SUPER_ADMIN", "APPROVER", "MEDIA_MANAGER"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const { user } = auth;

  const rate = checkRateLimit(`admin-delete:${user.id}`, 40, 60_000);
  if (!rate.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  const { searchParams } = new URL(req.url);
  const collection = searchParams.get("collection");
  const id = searchParams.get("id");

  const deletableCollections = new Set([
    "announcements",
    "offers",
    "employees",
    "media_assets",
    "videos",
    "history_milestones",
  ]);
  if (!collection || !id || !deletableCollections.has(collection)) {
    return NextResponse.json(
      { error: "Valid deletable collection and id required" },
      { status: 400 }
    );
  }

  if (
    user.role === "MEDIA_MANAGER" &&
    collection !== "media_assets" &&
    collection !== "videos"
  ) {
    return NextResponse.json({ error: "Media Managers can only delete media items" }, { status: 403 });
  }

  await deleteEntity(
    collection as
      | "announcements"
      | "offers"
      | "employees"
      | "media_assets"
      | "videos"
      | "history_milestones",
    id
  );

  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
  await recordActivityLog({
    actor_id: user.id,
    actor_name: user.name,
    actor_role: user.role,
    action: `DELETE_${collection.toUpperCase()}`,
    entity_type: collection,
    entity_id: id,
    summary: `Deleted ${collection} record ${id}`,
    ip_address: ip,
  });

  revalidatePortalPaths(collection);
  return NextResponse.json({ ok: true });
}
