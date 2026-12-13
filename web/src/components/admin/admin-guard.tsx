import React from "react";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export function AdminAccessDenied({ message }: { message?: string }) {
  return (
    <Card className="border-[#FECDCA] bg-[#FFFDFC]">
      <CardContent className="flex flex-col items-start gap-3 p-6 text-sm text-[#B42318]">
        <div className="flex items-center gap-2 font-bold">
          <ShieldAlert className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>Access Restricted</span>
        </div>
        <p className="text-[#526259]">
          {message || "Your assigned role does not have permission to view or edit this section."}
        </p>
        <Link
          href="/admin/dashboard"
          className="inline-flex min-h-[38px] items-center rounded-full bg-[#176B45] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#125637]"
        >
          Return to Dashboard
        </Link>
      </CardContent>
    </Card>
  );
}
