import React from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { getPendingApprovalsCountForRole } from "@/lib/cms/client";
import { AdminShell } from "@/components/admin/admin-shell";

export default async function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) {
    redirect("/admin/login");
  }

  const pendingApprovalsCount = await getPendingApprovalsCountForRole(user.role);

  return (
    <AdminShell user={user} pendingApprovalsCount={pendingApprovalsCount}>
      {children}
    </AdminShell>
  );
}
