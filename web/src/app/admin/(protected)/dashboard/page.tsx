import React from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Image as ImageIcon,
  Megaphone,
  Sparkles,
  Users,
  Video,
} from "lucide-react";
import { getSessionUser } from "@/lib/auth/session";
import {
  getActivityLogsAdmin,
  getAdminDashboardStats,
  getApprovalRequestsAdmin,
} from "@/lib/cms/client";
import { formatTimestampIST } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ApprovalQueue } from "@/components/admin/approval-queue";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [user, stats, approvals, logs] = await Promise.all([
    getSessionUser(),
    getAdminDashboardStats(),
    getApprovalRequestsAdmin(),
    getActivityLogsAdmin(),
  ]);

  const isEditorial =
    user?.role === "SUPER_ADMIN" ||
    user?.role === "EDITOR" ||
    user?.role === "APPROVER";
  const canViewAuditLogs =
    user?.role === "SUPER_ADMIN" || user?.role === "APPROVER";
  const scopedApprovals =
    user?.role === "MEDIA_MANAGER"
      ? approvals.filter(
          (a) => a.entity_type === "media_asset" || a.entity_type === "video"
        )
      : approvals;
  const scopedPendingCount = scopedApprovals.filter(
    (a) => a.status === "pending"
  ).length;

  const widgets = [
    ...(isEditorial
      ? [
          {
            label: "Total Announcements",
            value: stats.totalAnnouncements,
            href: "/admin/announcements",
            icon: Megaphone,
            color: "text-[#176B45] bg-[#E6F2EC]",
          },
          {
            label: "Active Offers",
            value: stats.activeOffers,
            href: "/admin/offers",
            icon: Sparkles,
            color: "text-[#164B70] bg-[#E7EFF5]",
          },
          {
            label: "Total Employees",
            value: stats.totalEmployees,
            href: "/admin/staff",
            icon: Users,
            color: "text-[#176B45] bg-[#E6F2EC]",
          },
        ]
      : []),
    {
      label: "Gallery Images",
      value: stats.galleryImages,
      href: "/admin/gallery",
      icon: ImageIcon,
      color: "text-[#164B70] bg-[#E7EFF5]",
    },
    {
      label: "Videos",
      value: stats.totalVideos,
      href: "/admin/videos",
      icon: Video,
      color: "text-[#176B45] bg-[#E6F2EC]",
    },
    {
      label: "Pending Approvals",
      value: scopedPendingCount,
      href: "#approvals",
      icon: CheckCircle2,
      color: "text-[#805B07] bg-[#FDF5DE]",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Widgets */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {widgets.map((w) => {
          const Icon = w.icon;
          return (
            <Link key={w.label} href={w.href}>
              <Card className="transition-colors hover:border-[#176B45]">
                <CardContent className="flex items-center justify-between p-5">
                  <div>
                    <p className="text-sm font-medium text-[#526259]">
                      {w.label}
                    </p>
                    <p className="mt-1 text-3xl font-bold text-[#17231D]">
                      {w.value}
                    </p>
                  </div>
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl ${w.color}`}
                  >
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Approval Queue */}
      {user && (
        <ApprovalQueue
          requests={scopedApprovals}
          userRole={user.role}
        />
      )}

      {/* Recent Activity */}
      {canViewAuditLogs && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Recently Updated Content & Audit Trail</span>
              <Link
                href="/admin/activity-logs"
                className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[#176B45] hover:underline xl:min-h-0"
              >
                View All Logs →
              </Link>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="divide-y divide-[#EEF2EE]">
              {logs.slice(0, 8).map((log) => (
                <div
                  key={log.id}
                  className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#17231D]">
                      {log.summary}
                    </p>
                    <p className="text-xs text-[#526259]">
                      {log.actor_name} ({log.actor_role}) • {log.action}
                    </p>
                  </div>
                  <Badge variant="muted" className="self-start sm:self-center">
                    {formatTimestampIST(log.created_at)}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
