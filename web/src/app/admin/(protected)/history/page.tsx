import React from "react";
import { getSessionUser } from "@/lib/auth/session";
import { getAllHistoryAdmin } from "@/lib/cms/client";
import { AdminAccessDenied } from "@/components/admin/admin-guard";
import { HistoryManager } from "@/components/admin/history-manager";

export const dynamic = "force-dynamic";

const ALLOWED_ROLES = new Set(["SUPER_ADMIN", "EDITOR", "APPROVER"]);

export default async function AdminHistoryPage() {
  const user = await getSessionUser();
  if (!user || !ALLOWED_ROLES.has(user.role)) {
    return <AdminAccessDenied />;
  }

  const milestones = await getAllHistoryAdmin();
  return (
    <HistoryManager
      initialMilestones={milestones}
      userRole={user.role}
    />
  );
}
