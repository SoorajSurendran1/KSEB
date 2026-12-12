import React from "react";
import { getSessionUser } from "@/lib/auth/session";
import {
  getAllEmployeesAdmin,
  getDepartmentsAndDesignations,
} from "@/lib/cms/client";
import { StaffManager } from "@/components/admin/staff-manager";

export const dynamic = "force-dynamic";

export default async function AdminStaffPage() {
  const [user, employees, { departments, designations }] = await Promise.all([
    getSessionUser(),
    getAllEmployeesAdmin(),
    getDepartmentsAndDesignations(),
  ]);
  return (
    <StaffManager
      initialEmployees={employees}
      departments={departments}
      designations={designations}
      userRole={user?.role ?? "EDITOR"}
    />
  );
}
