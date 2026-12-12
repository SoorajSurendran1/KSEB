import React from "react";
import { getSessionUser } from "@/lib/auth/session";
import { getAllAnnouncementsAdmin } from "@/lib/cms/client";
import { AnnouncementsManager } from "@/components/admin/announcements-manager";

export const dynamic = "force-dynamic";

export default async function AdminAnnouncementsPage() {
  const [user, items] = await Promise.all([
    getSessionUser(),
    getAllAnnouncementsAdmin(),
  ]);
  return (
    <AnnouncementsManager
      initialItems={items}
      userRole={user?.role ?? "EDITOR"}
    />
  );
}
