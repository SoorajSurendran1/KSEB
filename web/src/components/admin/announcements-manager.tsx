"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Send, Trash2, Upload } from "lucide-react";
import { submitApprovalRequest, toLocalDateTimeInput } from "@/lib/admin-client";
import { BilingualField } from "@/components/admin/bilingual-field";
import { StatusBanner, type FeedbackState } from "@/components/admin/status-banner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type {
  Announcement,
  AnnouncementCategory,
  AnnouncementSource,
  ContentStatus,
  UserRole,
} from "@/types/cms";

export function AnnouncementsManager({
  initialItems,
  userRole,
}: {
  initialItems: Announcement[];
  userRole: UserRole;
}) {
  const router = useRouter();
  const canPublish = userRole === "SUPER_ADMIN" || userRole === "APPROVER";
  const formRef = useRef<HTMLFormElement | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [titleMl, setTitleMl] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [summaryMl, setSummaryMl] = useState("");
  const [summaryEn, setSummaryEn] = useState("");
  const [bodyMl, setBodyMl] = useState("");
  const [bodyEn, setBodyEn] = useState("");
  const [category, setCategory] = useState<AnnouncementCategory>("notice");
  const [sourceType, setSourceType] = useState<AnnouncementSource>("section_custom");
  const [externalUrl, setExternalUrl] = useState("");
  const [isUrgent, setIsUrgent] = useState(false);
  const [scheduledFor, setScheduledFor] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [attachmentUrl, setAttachmentUrl] = useState("");
  const [attachmentName, setAttachmentName] = useState("");
  const [listFilter, setListFilter] = useState("");
  const [statusMessage, setStatusMessage] = useState<FeedbackState>(null);
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setTitleMl("");
    setTitleEn("");
    setSummaryMl("");
    setSummaryEn("");
    setBodyMl("");
    setBodyEn("");
    setCategory("notice");
    setSourceType("section_custom");
    setExternalUrl("");
    setIsUrgent(false);
    setScheduledFor("");
    setExpiresAt("");
    setAttachmentUrl("");
    setAttachmentName("");
  };

  const loadForEdit = (item: Announcement) => {
    setEditingId(item.id);
    setTitleMl(item.title_ml);
    setTitleEn(item.title_en);
    setSummaryMl(item.summary_ml);
    setSummaryEn(item.summary_en);
    setBodyMl(item.body_ml);
    setBodyEn(item.body_en);
    setCategory(item.category);
    setSourceType(item.source_type ?? "section_custom");
    setExternalUrl(item.external_url || "");
    setIsUrgent(item.is_urgent);
    setScheduledFor(toLocalDateTimeInput(item.scheduled_for));
    setExpiresAt(toLocalDateTimeInput(item.expires_at));
    setAttachmentUrl(item.attachment_url || "");
    setAttachmentName(item.attachment_name || "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setStatusMessage(null);
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = (await res.json().catch(() => ({}))) as {
        url?: string;
        fileName?: string;
        error?: string;
      };
      if (!res.ok) {
        setStatusMessage({ text: json.error || "Upload failed", kind: "error" });
        return;
      }
      setAttachmentUrl(json.url || "");
      setAttachmentName(json.fileName || file.name);
      setStatusMessage({ text: "PDF/File validated and attached.", kind: "success" });
    } catch {
      setStatusMessage({ text: "Network error. Failed to upload file.", kind: "error" });
    }
  };

  const saveAnnouncement = async (targetStatus: ContentStatus) => {
    if (formRef.current && !formRef.current.reportValidity()) return;
    setSaving(true);
    setStatusMessage(null);
    try {
      const res = await fetch("/api/admin/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          collection: "announcements",
          data: {
            ...(editingId ? { id: editingId } : {}),
            title_ml: titleMl,
            title_en: titleEn,
            summary_ml: summaryMl,
            summary_en: summaryEn,
            body_ml: bodyMl,
            body_en: bodyEn,
            category,
            source_type: sourceType,
            external_url: externalUrl.trim() || null,
            is_urgent: isUrgent,
            scheduled_for: scheduledFor ? new Date(scheduledFor).toISOString() : null,
            expires_at: expiresAt ? new Date(expiresAt).toISOString() : null,
            attachment_url: attachmentUrl || null,
            attachment_name: attachmentName || null,
            status: targetStatus,
          },
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { data?: Announcement; error?: string };
      if (!res.ok) {
        setStatusMessage({ text: json.error || "Failed to save", kind: "error" });
        return;
      }

      if (targetStatus === "pending_approval" && json.data) {
        const apr = await submitApprovalRequest({
          entity_type: "announcement",
          entity_id: json.data.id,
          entity_title: titleEn || titleMl,
        });
        if (!apr.ok) {
          setStatusMessage({ text: apr.error, kind: "error" });
          router.refresh();
          return;
        }
      }

      resetForm();
      setStatusMessage({ text: "Saved successfully.", kind: "success" });
      router.refresh();
    } catch {
      setStatusMessage({ text: "Network error. Failed to save announcement.", kind: "error" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this announcement? This action is logged.")) {
      return;
    }
    try {
      const res = await fetch(
        `/api/admin/content?collection=announcements&id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        if (editingId === id) resetForm();
        setStatusMessage({ text: "Announcement deleted.", kind: "success" });
        router.refresh();
      } else {
        const json = (await res.json().catch(() => ({}))) as { error?: string };
        setStatusMessage({ text: json.error || "Delete failed", kind: "error" });
      }
    } catch {
      setStatusMessage({ text: "Network error. Failed to delete announcement.", kind: "error" });
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex flex-wrap items-center justify-between gap-2">
            <span>{editingId ? "Edit Announcement" : "Create Announcement"}</span>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href="#records-list"
                className="inline-flex min-h-[44px] items-center rounded-lg border border-[#D7E0D9] px-3 text-xs font-semibold text-[#164B70] hover:bg-[#E7EFF5] xl:min-h-[38px]"
              >
                View List ({initialItems.length})
              </a>
              {editingId && (
                <Button type="button" variant="outline" size="sm" onClick={resetForm}>
                  New Announcement
                </Button>
              )}
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form ref={formRef} onSubmit={(e) => e.preventDefault()} className="space-y-4">
          <StatusBanner message={statusMessage} />

          <BilingualField
            label="Announcement Title"
            mlValue={titleMl}
            enValue={titleEn}
            onMlChange={setTitleMl}
            onEnChange={setTitleEn}
            required
          />

          <BilingualField
            label="Short Summary"
            mlValue={summaryMl}
            enValue={summaryEn}
            onMlChange={setSummaryMl}
            onEnChange={setSummaryEn}
            multiline
            required
          />

          <BilingualField
            label="Full Notice / Circular Details"
            mlValue={bodyMl}
            enValue={bodyEn}
            onMlChange={setBodyMl}
            onEnChange={setBodyEn}
            multiline
            required
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label htmlFor="ann-category" className="block text-sm font-semibold">Category</label>
              <select
                id="ann-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as AnnouncementCategory)}
                className="min-h-[44px] w-full rounded-lg border border-[#D7E0D9] bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#176B45]"
              >
                <option value="notice">Public Notice</option>
                <option value="power_outage">Power Outage</option>
                <option value="circular">Circular</option>
                <option value="office_update">Office Update</option>
                <option value="safety">Safety Advisory</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="ann-source" className="block text-sm font-semibold">Announcement Source</label>
              <select
                id="ann-source"
                value={sourceType}
                onChange={(e) => setSourceType(e.target.value as AnnouncementSource)}
                className="min-h-[44px] w-full rounded-lg border border-[#D7E0D9] bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#176B45]"
              >
                <option value="section_custom">Kumbazha Section (Custom)</option>
                <option value="kseb_official">KSEB Official Circular</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="ann-scheduled" className="block text-sm font-semibold">
                Schedule Publish (Optional)
              </label>
              <Input
                id="ann-scheduled"
                type="datetime-local"
                value={scheduledFor}
                onChange={(e) => setScheduledFor(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="ann-expires" className="block text-sm font-semibold">
                Expires At (Optional)
              </label>
              <Input
                id="ann-expires"
                type="datetime-local"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="ann-external-url" className="block text-sm font-semibold">
                Official KSEB Portal URL (Optional)
              </label>
              <Input
                id="ann-external-url"
                type="url"
                value={externalUrl}
                onChange={(e) => setExternalUrl(e.target.value)}
                placeholder="https://pse.kseb.in/Outages/webreport"
              />
            </div>

            <div className="flex items-end pb-2">
              <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={isUrgent}
                  onChange={(e) => setIsUrgent(e.target.checked)}
                  className="h-5 w-5 accent-[#176B45]"
                />
                <span>Mark as Urgent Notification</span>
              </label>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border border-[#D7E0D9] bg-white px-4 py-2 text-sm font-semibold hover:bg-[#EEF2EE]">
              <Upload className="h-4 w-4 text-[#164B70]" aria-hidden="true" />
              <span>Attach Circular PDF</span>
              <input
                type="file"
                accept=".pdf,application/pdf"
                className="sr-only"
                onChange={handleFileUpload}
              />
            </label>
            {attachmentName && (
              <span className="text-sm text-[#176B45] font-medium">
                Attached: {attachmentName}
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              disabled={saving}
              onClick={() => saveAnnouncement("draft")}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Save Draft</span>
            </Button>
            <Button
              type="button"
              variant="secondary"
              disabled={saving}
              onClick={() => saveAnnouncement("pending_approval")}
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>Submit for Approval</span>
            </Button>
            {canPublish && (
              <Button
                type="button"
                disabled={saving}
                onClick={() => saveAnnouncement("published")}
              >
                <span>Publish Now</span>
              </Button>
            )}
          </div>
          </form>
        </CardContent>
      </Card>

      {/* Existing Announcements Table */}
      <Card id="records-list">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle>All Announcements ({initialItems.length})</CardTitle>
          <Input
            type="search"
            value={listFilter}
            onChange={(e) => setListFilter(e.target.value)}
            placeholder="Filter announcements..."
            aria-label="Filter announcements"
            className="sm:max-w-xs"
          />
        </CardHeader>
        <CardContent className="space-y-3">
          {initialItems
            .filter((item) => {
              const q = listFilter.trim().toLowerCase();
              if (!q) return true;
              return (
                item.title_en.toLowerCase().includes(q) ||
                item.title_ml.toLowerCase().includes(q) ||
                item.category.toLowerCase().includes(q)
              );
            })
            .map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-3 rounded-lg border border-[#D7E0D9] bg-[#F7F9F7] p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant={
                      item.status === "published"
                        ? "default"
                        : item.status === "pending_approval"
                        ? "highlight"
                        : "muted"
                    }
                  >
                    {item.status}
                  </Badge>
                  <Badge variant="secondary">{item.category}</Badge>
                </div>
                <p className="font-semibold text-[#17231D]">{item.title_en}</p>
                <p className="text-sm text-[#526259]">{item.title_ml}</p>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => loadForEdit(item)}
                >
                  Edit
                </Button>
                {canPublish && (
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    aria-label={`Delete announcement ${item.title_en}`}
                    onClick={() => handleDelete(item.id)}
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
