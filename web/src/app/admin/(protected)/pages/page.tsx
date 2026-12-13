import React from "react";
import { getSessionUser } from "@/lib/auth/session";
import { getAllPagesAdmin } from "@/lib/cms/client";
import { AdminAccessDenied } from "@/components/admin/admin-guard";
import { PagesManager } from "@/components/admin/pages-manager";

export const dynamic = "force-dynamic";

const ALLOWED_ROLES = new Set(["SUPER_ADMIN", "EDITOR", "APPROVER"]);

export default async function AdminPagesPage() {
  const user = await getSessionUser();
  if (!user || !ALLOWED_ROLES.has(user.role)) {
    return <AdminAccessDenied />;
  }

  const pages = await getAllPagesAdmin();
  return (
    <PagesManager
      initialPages={pages}
      userRole={user.role}
    />
  );
}
