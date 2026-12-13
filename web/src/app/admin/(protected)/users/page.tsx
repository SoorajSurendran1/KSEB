import React from "react";
import { getSessionUser } from "@/lib/auth/session";
import { getAllUsersAdmin } from "@/lib/cms/client";
import { Card, CardContent } from "@/components/ui/card";
import { UsersManager } from "@/components/admin/users-manager";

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
    <UsersManager initialUsers={users} currentUserId={currentUser.id} />
  );
}
