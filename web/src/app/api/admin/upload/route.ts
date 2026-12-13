import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { verifySameOrigin } from "@/lib/auth/csrf";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { requireRole } from "@/lib/auth/session";
import { getCmsConfig } from "@/lib/cms/config";
import { recordActivityLog } from "@/lib/cms/client";
import {
  ALLOWED_UPLOAD_MIME_TYPES,
  MAX_UPLOAD_BYTES,
  validateUploadSignature,
} from "@/lib/validation/schemas";

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const auth = await requireRole([
    "SUPER_ADMIN",
    "EDITOR",
    "APPROVER",
    "MEDIA_MANAGER",
  ]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const rate = checkRateLimit(`admin-upload:${auth.user.id}`, 20, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Upload rate limit exceeded. Retry in ${rate.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  const formData = await req.formData().catch(() => null);
  if (!formData) {
    return NextResponse.json({ error: "Multipart form data required" }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "File is required" }, { status: 400 });
  }

  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json(
      { error: "File size must be between 1 byte and 10 MB" },
      { status: 400 }
    );
  }

  if (!ALLOWED_UPLOAD_MIME_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: "Unsupported file type. Allowed: JPEG, PNG, WebP, AVIF, PDF" },
      { status: 400 }
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!validateUploadSignature(buffer, file.type)) {
    return NextResponse.json(
      { error: "File header does not match declared MIME type" },
      { status: 400 }
    );
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120);
  const cfg = getCmsConfig();
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";

  if (!cfg.useDevFallback && cfg.directusUrl && cfg.staticToken) {
    const directusForm = new FormData();
    directusForm.append("file", new Blob([buffer], { type: file.type }), safeName);
    const res = await fetch(`${cfg.directusUrl}/files`, {
      method: "POST",
      headers: { Authorization: `Bearer ${cfg.staticToken}` },
      body: directusForm,
    });
    if (!res.ok) {
      return NextResponse.json(
        { error: "Directus file upload failed" },
        { status: 502 }
      );
    }
    const json = (await res.json()) as { data: { id: string } };
    const assetBase = cfg.publicDirectusUrl || cfg.directusUrl;
    const url = `${assetBase}/assets/${json.data.id}`;
    await recordActivityLog({
      actor_id: auth.user.id,
      actor_name: auth.user.name,
      actor_role: auth.user.role,
      action: "UPLOAD_FILE",
      entity_type: "file",
      entity_id: json.data.id,
      summary: `Uploaded ${safeName} (${file.type})`,
      ip_address: ip,
    });
    return NextResponse.json({
      url,
      fileName: safeName,
      mimeType: file.type,
      sizeBytes: file.size,
    });
  }

  // Dev/serverless fallback writes validated file safely under public/uploads (or os.tmpdir on read-only FS)
  const storedName = `${Date.now()}-${randomUUID().slice(0, 8)}-${safeName}`;
  const uploadsDir =
    process.env.VERCEL === "1"
      ? path.join(os.tmpdir(), "kseb-uploads")
      : path.join(process.cwd(), "public", "uploads");
  try {
    await fs.mkdir(uploadsDir, { recursive: true });
    await fs.writeFile(path.join(uploadsDir, storedName), buffer);
  } catch {
    const tmpUploadsDir = path.join(os.tmpdir(), "kseb-uploads");
    await fs.mkdir(tmpUploadsDir, { recursive: true });
    await fs.writeFile(path.join(tmpUploadsDir, storedName), buffer);
  }

  await recordActivityLog({
    actor_id: auth.user.id,
    actor_name: auth.user.name,
    actor_role: auth.user.role,
    action: "UPLOAD_FILE_DEV",
    entity_type: "file",
    entity_id: storedName,
    summary: `Validated & stored upload ${storedName} (${file.type}, ${file.size} bytes)`,
    ip_address: ip,
  });

  return NextResponse.json({
    url: `/api/uploads/${storedName}`,
    fileName: safeName,
    mimeType: file.type,
    sizeBytes: file.size,
  });
}
