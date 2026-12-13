import React from "react";
import { getSessionUser } from "@/lib/auth/session";
import { getAllOffersAdmin } from "@/lib/cms/client";
import { AdminAccessDenied } from "@/components/admin/admin-guard";
import { OffersManager } from "@/components/admin/offers-manager";

export const dynamic = "force-dynamic";

const ALLOWED_ROLES = new Set(["SUPER_ADMIN", "EDITOR", "APPROVER"]);

export default async function AdminOffersPage() {
  const user = await getSessionUser();
  if (!user || !ALLOWED_ROLES.has(user.role)) {
    return <AdminAccessDenied />;
  }

  const offers = await getAllOffersAdmin();
  return (
    <OffersManager
      initialOffers={offers}
      userRole={user.role}
    />
  );
}
