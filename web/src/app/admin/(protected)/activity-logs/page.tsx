import React from "react";
import { Activity } from "lucide-react";
import { getSessionUser } from "@/lib/auth/session";
import { getActivityLogsAdmin } from "@/lib/cms/client";
import { formatTimestampIST } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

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

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-[#164B70]" aria-hidden="true" />
          <span>System Audit & Activity Logs ({logs.length})</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="divide-y divide-[#EEF2EE]">
          {logs.map((log) => (
            <div
              key={log.id}
              className="flex flex-col gap-2 py-3.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary">{log.action}</Badge>
                  <Badge variant="muted">{log.entity_type}</Badge>
                </div>
                <p className="text-sm font-semibold text-[#17231D]">
                  {log.summary}
                </p>
                <p className="text-xs text-[#526259]">
                  Actor: {log.actor_name} ({log.actor_role}) • IP: {log.ip_address}
                </p>
              </div>
              <span className="text-xs font-medium text-[#526259]">
                {formatTimestampIST(log.created_at)}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
