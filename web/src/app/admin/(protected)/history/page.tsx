import React from "react";
import { getSessionUser } from "@/lib/auth/session";
import { getAllHistoryAdmin } from "@/lib/cms/client";
import { HistoryManager } from "@/components/admin/history-manager";

export const dynamic = "force-dynamic";

export default async function AdminHistoryPage() {
  const [user, milestones] = await Promise.all([
    getSessionUser(),
    getAllHistoryAdmin(),
  ]);
  return (
    <HistoryManager
      initialMilestones={milestones}
      userRole={user?.role ?? "EDITOR"}
    />
  );
}
