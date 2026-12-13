import { NextRequest, NextResponse } from "next/server";
import { verifySameOrigin } from "@/lib/auth/csrf";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { requireRole } from "@/lib/auth/session";
import {
  recordActivityLog,
  reviewApprovalRequest,
  submitForApproval,
} from "@/lib/cms/client";
import { revalidatePortalPaths } from "@/lib/cms/revalidate";
import type { ApprovalRequest } from "@/types/cms";

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  let body: {
    action?: "submit" | "approve" | "reject";
    entity_type?: ApprovalRequest["entity_type"];
    entity_id?: string;
    entity_title?: string;
    approval_id?: string;
    review_notes?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
  const rate = checkRateLimit(`admin-approvals:${ip}`, 40, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Rate limit exceeded. Retry in ${rate.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  if (body.action === "submit") {
    const auth = await requireRole([
      "SUPER_ADMIN",
      "EDITOR",
      "APPROVER",
      "MEDIA_MANAGER",
    ]);
    if ("error" in auth) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }
    if (!body.entity_type || !body.entity_id || !body.entity_title) {
      return NextResponse.json(
        { error: "entity_type, entity_id, and entity_title are required" },
        { status: 400 }
      );
    }

    const request = await submitForApproval({
      entity_type: body.entity_type,
      entity_id: body.entity_id,
      entity_title: body.entity_title,
      requested_by: auth.user.id,
      requested_by_name: auth.user.name,
    });

    await recordActivityLog({
      actor_id: auth.user.id,
      actor_name: auth.user.name,
      actor_role: auth.user.role,
      action: "SUBMIT_FOR_APPROVAL",
      entity_type: body.entity_type,
      entity_id: body.entity_id,
      summary: `Submitted "${body.entity_title}" for approval`,
      ip_address: ip,
    });

    return NextResponse.json({ data: request });
  }

  if (body.action === "approve" || body.action === "reject") {
    const auth = await requireRole(["SUPER_ADMIN", "APPROVER"]);
    if ("error" in auth) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }
    if (!body.approval_id) {
      return NextResponse.json(
        { error: "approval_id is required" },
        { status: 400 }
      );
    }

    const decision = body.action === "approve" ? "approved" : "rejected";
    const updated = await reviewApprovalRequest({
      approval_id: body.approval_id,
      decision,
      reviewer_id: auth.user.id,
      reviewer_name: auth.user.name,
      review_notes: body.review_notes,
    });

    if (!updated) {
      return NextResponse.json(
        { error: "Approval request not found" },
        { status: 404 }
      );
    }

    await recordActivityLog({
      actor_id: auth.user.id,
      actor_name: auth.user.name,
      actor_role: auth.user.role,
      action: decision === "approved" ? "APPROVE_AND_PUBLISH" : "REJECT_CONTENT",
      entity_type: updated.entity_type,
      entity_id: updated.entity_id,
      summary: `${decision === "approved" ? "Approved and published" : "Rejected"} "${updated.entity_title}"`,
      ip_address: ip,
    });

    revalidatePortalPaths(updated.entity_type);
    return NextResponse.json({ data: updated });
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}
