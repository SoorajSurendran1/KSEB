import React from "react";
import { getSessionUser } from "@/lib/auth/session";
import { getOfficeSettings } from "@/lib/cms/client";
import { SettingsManager } from "@/components/admin/settings-manager";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const [user, settings] = await Promise.all([
    getSessionUser(),
    getOfficeSettings(),
  ]);
  return (
    <SettingsManager
      initialSettings={settings}
      userRole={user?.role ?? "EDITOR"}
    />
  );
}
