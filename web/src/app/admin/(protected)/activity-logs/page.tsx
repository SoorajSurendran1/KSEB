import React from "react";
import { getSessionUser } from "@/lib/auth/session";
import { getActivityLogsAdmin } from "@/lib/cms/client";
import { Card, CardContent } from "@/components/ui/card";
import { ActivityLogsBrowser } from "@/components/admin/activity-logs-browser";

export const dynamic = "force-dynamic";

export default async function AdminActivityLogsPage() {
  const user = await getSessionUser();
  if (user?.role !== "SUPER_ADMIN" && user?.role !== "APPROVER") {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-[#B42318]">
          Access restricted. Only Super Admins and Approvers can review system audit logs.
        </CardContent>
      </Card>
    );
  }

  const logs = await getActivityLogsAdmin();

  return <ActivityLogsBrowser logs={logs} />;
}
