import React from "react";
import { getSessionUser } from "@/lib/auth/session";
import { getAllPagesAdmin } from "@/lib/cms/client";
import { PagesManager } from "@/components/admin/pages-manager";

export const dynamic = "force-dynamic";

export default async function AdminPagesPage() {
  const [user, pages] = await Promise.all([
    getSessionUser(),
    getAllPagesAdmin(),
  ]);
  return (
    <PagesManager
      initialPages={pages}
      userRole={user?.role ?? "EDITOR"}
    />
  );
}
