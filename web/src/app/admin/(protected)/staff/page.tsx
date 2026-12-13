import React from "react";
import { getSessionUser } from "@/lib/auth/session";
import {
  getAllEmployeesAdmin,
  getDepartmentsAndDesignations,
} from "@/lib/cms/client";
import { AdminAccessDenied } from "@/components/admin/admin-guard";
import { StaffManager } from "@/components/admin/staff-manager";

export const dynamic = "force-dynamic";

const ALLOWED_ROLES = new Set(["SUPER_ADMIN", "EDITOR", "APPROVER"]);

export default async function AdminStaffPage() {
  const user = await getSessionUser();
  if (!user || !ALLOWED_ROLES.has(user.role)) {
    return <AdminAccessDenied />;
  }

  const [employees, { departments, designations }] = await Promise.all([
    getAllEmployeesAdmin(),
    getDepartmentsAndDesignations(),
  ]);
  return (
    <StaffManager
      initialEmployees={employees}
      departments={departments}
      designations={designations}
      userRole={user.role}
    />
  );
}
