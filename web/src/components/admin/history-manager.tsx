"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Send, Trash2 } from "lucide-react";
import { BilingualField } from "@/components/admin/bilingual-field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { ContentStatus, HistoryMilestone, UserRole } from "@/types/cms";

export function HistoryManager({
  initialMilestones,
  userRole,
}: {
  initialMilestones: HistoryMilestone[];
  userRole: UserRole;
}) {
  const router = useRouter();
  const canPublish = userRole === "SUPER_ADMIN" || userRole === "APPROVER";

  const [year, setYear] = useState(2026);
  const [titleMl, setTitleMl] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [descMl, setDescMl] = useState("");
  const [descEn, setDescEn] = useState("");
  const [achMl, setAchMl] = useState("");
  const [achEn, setAchEn] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  const saveMilestone = async (status: ContentStatus) => {
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        collection: "history_milestones",
        data: {
          year: Number(year),
          title_ml: titleMl,
          title_en: titleEn,
          description_ml: descMl,
          description_en: descEn,
          achievement_ml: achMl,
          achievement_en: achEn,
          sort_order: Number(year),
          status,
        },
      }),
    });
    const json = (await res.json()) as { data?: HistoryMilestone; error?: string };
    if (!res.ok) {
      setMsg(json.error || "Save failed");
      return;
    }
    if (status === "pending_approval" && json.data) {
      await fetch("/api/admin/approvals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "submit",
          entity_type: "history_milestone",
          entity_id: json.data.id,
          entity_title: `${year}: ${titleEn || titleMl}`,
        }),
      });
    }
    setTitleMl("");
    setTitleEn("");
    setDescMl("");
    setDescEn("");
    setAchMl("");
    setAchEn("");
    setMsg("Milestone saved.");
    router.refresh();
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(
      `/api/admin/content?collection=history_milestones&id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    if (res.ok) router.refresh();
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Add Historical Milestone</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {msg && (
            <p className="rounded-lg bg-[#E6F2EC] p-3 text-sm font-medium text-[#176B45]">
              {msg}
            </p>
          )}
          <div className="max-w-xs space-y-1.5">
            <label className="block text-sm font-semibold">Year</label>
            <Input
              type="number"
              min={1900}
              max={2100}
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
            />
          </div>
          <BilingualField
            label="Milestone Title"
            mlValue={titleMl}
            enValue={titleEn}
            onMlChange={setTitleMl}
            onEnChange={setTitleEn}
            required
          />
          <BilingualField
            label="Description"
            mlValue={descMl}
            enValue={descEn}
            onMlChange={setDescMl}
            onEnChange={setDescEn}
            multiline
            required
          />
          <BilingualField
            label="Key Achievement"
            mlValue={achMl}
            enValue={achEn}
            onMlChange={setAchMl}
            onEnChange={setAchEn}
          />
          <div className="flex flex-wrap gap-3">
            <Button type="button" variant="outline" onClick={() => saveMilestone("draft")}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Save Draft</span>
            </Button>
            <Button type="button" variant="secondary" onClick={() => saveMilestone("pending_approval")}>
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>Submit for Approval</span>
            </Button>
            {canPublish && (
              <Button type="button" onClick={() => saveMilestone("published")}>
                <span>Publish Milestone</span>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Timeline Milestones ({initialMilestones.length})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {initialMilestones.map((m) => (
            <div
              key={m.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-[#D7E0D9] bg-[#F7F9F7] p-4"
            >
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant="secondary">{m.year}</Badge>
                  <Badge variant="default">{m.status}</Badge>
                </div>
                <p className="font-semibold text-[#17231D]">{m.title_en}</p>
                <p className="text-sm text-[#526259]">{m.title_ml}</p>
              </div>
              {canPublish && (
                <Button
                  type="button"
                  size="sm"
                  variant="destructive"
                  onClick={() => handleDelete(m.id)}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </Button>
              )}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
