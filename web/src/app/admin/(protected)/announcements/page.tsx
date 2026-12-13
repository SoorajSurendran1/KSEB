import React from "react";
import { getSessionUser } from "@/lib/auth/session";
import { getAllAnnouncementsAdmin } from "@/lib/cms/client";
import { AdminAccessDenied } from "@/components/admin/admin-guard";
import { AnnouncementsManager } from "@/components/admin/announcements-manager";

export const dynamic = "force-dynamic";

const ALLOWED_ROLES = new Set(["SUPER_ADMIN", "EDITOR", "APPROVER"]);

export default async function AdminAnnouncementsPage() {
  const user = await getSessionUser();
  if (!user || !ALLOWED_ROLES.has(user.role)) {
    return <AdminAccessDenied />;
  }

  const items = await getAllAnnouncementsAdmin();
  return (
    <AnnouncementsManager
      initialItems={items}
      userRole={user.role}
    />
  );
}
