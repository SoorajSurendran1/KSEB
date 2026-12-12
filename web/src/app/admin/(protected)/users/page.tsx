import React from "react";
import { ShieldCheck } from "lucide-react";
import { getSessionUser } from "@/lib/auth/session";
import { getAllUsersAdmin } from "@/lib/cms/client";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const [currentUser, users] = await Promise.all([
    getSessionUser(),
    getAllUsersAdmin(),
  ]);

  if (currentUser?.role !== "SUPER_ADMIN") {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-[#B42318]">
          Access restricted. Only Super Admins can view and manage user roles.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#176B45]" aria-hidden="true" />
            <span>Users & Role-Based Access Control</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {users.map((u) => (
            <div
              key={u.id}
              className="flex flex-col gap-2 rounded-lg border border-[#D7E0D9] bg-[#F7F9F7] p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="font-semibold text-[#17231D]">{u.name}</p>
                <p className="text-sm text-[#526259]">{u.email}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary">{u.role}</Badge>
                <Badge variant={u.mfa_enabled ? "default" : "muted"}>
                  {u.mfa_enabled ? "MFA Enabled" : "MFA Optional"}
                </Badge>
                <Badge variant={u.is_active ? "default" : "destructive"}>
                  {u.is_active ? "Active" : "Disabled"}
                </Badge>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
