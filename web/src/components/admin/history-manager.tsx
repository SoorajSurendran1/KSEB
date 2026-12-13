"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Send, Trash2, Upload } from "lucide-react";
import { submitApprovalRequest } from "@/lib/admin-client";
import { BilingualField } from "@/components/admin/bilingual-field";
import { StatusBanner, type FeedbackState } from "@/components/admin/status-banner";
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
  const formRef = useRef<HTMLFormElement | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [year, setYear] = useState(2026);
  const [titleMl, setTitleMl] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [descMl, setDescMl] = useState("");
  const [descEn, setDescEn] = useState("");
  const [achMl, setAchMl] = useState("");
  const [achEn, setAchEn] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [msg, setMsg] = useState<FeedbackState>(null);
  const [saving, setSaving] = useState(false);

  const reset = () => {
    setEditingId(null);
    setYear(2026);
    setTitleMl("");
    setTitleEn("");
    setDescMl("");
    setDescEn("");
    setAchMl("");
    setAchEn("");
    setPhotoUrl("");
  };

  const loadForEdit = (m: HistoryMilestone) => {
    setEditingId(m.id);
    setYear(m.year);
    setTitleMl(m.title_ml);
    setTitleEn(m.title_en);
    setDescMl(m.description_ml);
    setDescEn(m.description_en);
    setAchMl(m.achievement_ml);
    setAchEn(m.achievement_en);
    setPhotoUrl(m.photo_url || "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMsg(null);
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok) {
        setMsg({ text: json.error || "Photo upload failed", kind: "error" });
        return;
      }
      setPhotoUrl(json.url || "");
      setMsg({ text: "Milestone photo validated and attached.", kind: "success" });
    } catch {
      setMsg({ text: "Network error. Failed to upload milestone photo.", kind: "error" });
    }
  };

  const saveMilestone = async (status: ContentStatus) => {
    if (formRef.current && !formRef.current.reportValidity()) return;
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          collection: "history_milestones",
          data: {
            ...(editingId ? { id: editingId } : {}),
            year: Number(year),
            title_ml: titleMl,
            title_en: titleEn,
            description_ml: descMl,
            description_en: descEn,
            achievement_ml: achMl,
            achievement_en: achEn,
            photo_url: photoUrl || null,
            sort_order: Number(year),
            status,
          },
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { data?: HistoryMilestone; error?: string };
      if (!res.ok) {
        setMsg({ text: json.error || "Save failed", kind: "error" });
        return;
      }
      if (status === "pending_approval" && json.data) {
        const apr = await submitApprovalRequest({
          entity_type: "history_milestone",
          entity_id: json.data.id,
          entity_title: `${year}: ${titleEn || titleMl}`,
        });
        if (!apr.ok) {
          setMsg({ text: apr.error, kind: "error" });
          router.refresh();
          return;
        }
      }
      reset();
      setMsg({ text: "Milestone saved.", kind: "success" });
      router.refresh();
    } catch {
      setMsg({ text: "Network error. Failed to save milestone.", kind: "error" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this historical milestone? This action is logged.")) {
      return;
    }
    try {
      const res = await fetch(
        `/api/admin/content?collection=history_milestones&id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        if (editingId === id) reset();
        setMsg({ text: "Milestone deleted.", kind: "success" });
        router.refresh();
      } else {
        const json = (await res.json().catch(() => ({}))) as { error?: string };
        setMsg({ text: json.error || "Delete failed", kind: "error" });
      }
    } catch {
      setMsg({ text: "Network error. Failed to delete milestone.", kind: "error" });
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between gap-2">
            <span>{editingId ? "Edit Historical Milestone" : "Add Historical Milestone"}</span>
            {editingId && (
              <Button type="button" size="sm" variant="outline" onClick={reset}>
                New Milestone
              </Button>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form ref={formRef} onSubmit={(e) => e.preventDefault()} className="space-y-4">
          <StatusBanner message={msg} />
          <div className="max-w-xs space-y-1.5">
            <label htmlFor="history-year" className="block text-sm font-semibold">Year</label>
            <Input
              id="history-year"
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
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border border-[#D7E0D9] bg-white px-4 py-2 text-sm font-semibold hover:bg-[#EEF2EE]">
              <Upload className="h-4 w-4 text-[#164B70]" aria-hidden="true" />
              <span>Attach Milestone Photo (Optional)</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="sr-only"
                onChange={handlePhotoUpload}
              />
            </label>
            {photoUrl && (
              <span className="text-sm font-medium text-[#176B45]">
                Photo attached
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-3">
            <Button type="button" variant="outline" disabled={saving} onClick={() => saveMilestone("draft")}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Save Draft</span>
            </Button>
            <Button type="button" variant="secondary" disabled={saving} onClick={() => saveMilestone("pending_approval")}>
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>Submit for Approval</span>
            </Button>
            {canPublish && (
              <Button type="button" disabled={saving} onClick={() => saveMilestone("published")}>
                <span>Publish Milestone</span>
              </Button>
            )}
          </div>
          </form>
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
              className="flex flex-col gap-3 rounded-lg border border-[#D7E0D9] bg-[#F7F9F7] p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant="secondary">{m.year}</Badge>
                  <Badge variant="default">{m.status}</Badge>
                </div>
                <p className="font-semibold text-[#17231D]">{m.title_en}</p>
                <p className="text-sm text-[#526259]">{m.title_ml}</p>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => loadForEdit(m)}
                >
                  Edit
                </Button>
                {canPublish && (
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    aria-label={`Delete milestone ${m.title_en}`}
                    onClick={() => handleDelete(m.id)}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </Button>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
