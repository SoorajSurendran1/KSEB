import React from "react";
import { getSessionUser } from "@/lib/auth/session";
import { getAllOffersAdmin } from "@/lib/cms/client";
import { OffersManager } from "@/components/admin/offers-manager";

export const dynamic = "force-dynamic";

export default async function AdminOffersPage() {
  const [user, offers] = await Promise.all([
    getSessionUser(),
    getAllOffersAdmin(),
  ]);
  return (
    <OffersManager
      initialOffers={offers}
      userRole={user?.role ?? "EDITOR"}
    />
  );
}
