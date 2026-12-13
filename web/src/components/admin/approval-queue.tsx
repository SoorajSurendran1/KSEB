"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ApprovalRequest, UserRole } from "@/types/cms";

export function ApprovalQueue({
  requests,
  userRole,
}: {
  requests: ApprovalRequest[];
  userRole: UserRole;
}) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const canApprove = userRole === "SUPER_ADMIN" || userRole === "APPROVER";
  const pending = requests.filter((r) => r.status === "pending");

  const handleDecision = async (
    approvalId: string,
    action: "approve" | "reject"
  ) => {
    setBusyId(approvalId);
    setError(null);
    try {
      const res = await fetch("/api/admin/approvals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          approval_id: approvalId,
          review_notes:
            action === "approve"
              ? "Approved for public release"
              : "Returned for revision",
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(json.error || "Action failed");
        return;
      }
      router.refresh();
    } catch {
      setError("Network error. Failed to submit approval decision.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Card id="approvals">
      <CardHeader>
        <CardTitle className="flex items-center justify-between gap-2">
          <span>Approval Workflow Queue</span>
          <Badge variant={pending.length > 0 ? "highlight" : "default"}>
            {pending.length} Pending
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {error && (
          <p className="rounded-lg bg-[#FEF3F2] p-3 text-sm text-[#B42318]">
            {error}
          </p>
        )}

        {pending.length === 0 ? (
          <p className="text-sm text-[#526259]">
            All submitted items have been reviewed.
          </p>
        ) : (
          <div className="space-y-3">
            {pending.map((req) => (
              <div
                key={req.id}
                className="flex flex-col gap-3 rounded-lg border border-[#D7E0D9] bg-[#F7F9F7] p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary">{req.entity_type}</Badge>
                    <span className="text-xs text-[#526259]">
                      Submitted by {req.requested_by_name}
                    </span>
                  </div>
                  <p className="font-semibold text-[#17231D]">
                    {req.entity_title}
                  </p>
                </div>

                {canApprove ? (
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      size="sm"
                      disabled={busyId === req.id}
                      onClick={() => handleDecision(req.id, "approve")}
                    >
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>Approve & Publish</span>
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="destructive"
                      disabled={busyId === req.id}
                      onClick={() => handleDecision(req.id, "reject")}
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                      <span>Reject</span>
                    </Button>
                  </div>
                ) : (
                  <Badge variant="muted">Awaiting Approver</Badge>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
