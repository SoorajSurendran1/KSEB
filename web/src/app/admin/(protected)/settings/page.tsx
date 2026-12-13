import React from "react";
import { getSessionUser } from "@/lib/auth/session";
import { getOfficeSettings } from "@/lib/cms/client";
import { AdminAccessDenied } from "@/components/admin/admin-guard";
import { SettingsManager } from "@/components/admin/settings-manager";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const user = await getSessionUser();
  if (user?.role !== "SUPER_ADMIN") {
    return (
      <AdminAccessDenied message="Access restricted. Only Super Admins can modify office configuration & official links." />
    );
  }

  const settings = await getOfficeSettings();
  return (
    <SettingsManager
      initialSettings={settings}
      userRole={user.role}
    />
  );
}
