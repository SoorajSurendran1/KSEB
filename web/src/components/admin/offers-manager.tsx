"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Send, Trash2, Upload } from "lucide-react";
import { submitApprovalRequest } from "@/lib/admin-client";
import { getTodayIST } from "@/lib/utils";
import { BilingualField } from "@/components/admin/bilingual-field";
import { StatusBanner, type FeedbackState } from "@/components/admin/status-banner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { ContentStatus, Offer, UserRole } from "@/types/cms";

function getDefaultDates() {
  const start = getTodayIST();
  const base = new Date(`${start}T00:00:00Z`);
  base.setUTCDate(base.getUTCDate() + 180);
  const expiry = base.toISOString().slice(0, 10);
  return { start, expiry };
}

export function OffersManager({
  initialOffers,
  userRole,
}: {
  initialOffers: Offer[];
  userRole: UserRole;
}) {
  const router = useRouter();
  const canPublish = userRole === "SUPER_ADMIN" || userRole === "APPROVER";
  const formRef = useRef<HTMLFormElement | null>(null);
  const defaultDates = getDefaultDates();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [titleMl, setTitleMl] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [descMl, setDescMl] = useState("");
  const [descEn, setDescEn] = useState("");
  const [eligMl, setEligMl] = useState("");
  const [eligEn, setEligEn] = useState("");
  const [procMl, setProcMl] = useState("");
  const [procEn, setProcEn] = useState("");
  const [startDate, setStartDate] = useState(defaultDates.start);
  const [expiryDate, setExpiryDate] = useState(defaultDates.expiry);
  const [documentUrl, setDocumentUrl] = useState("");
  const [documentName, setDocumentName] = useState("");
  const [externalUrl, setExternalUrl] = useState("");
  const [listFilter, setListFilter] = useState("");
  const [msg, setMsg] = useState<FeedbackState>(null);
  const [saving, setSaving] = useState(false);

  const reset = () => {
    const fresh = getDefaultDates();
    setEditingId(null);
    setTitleMl("");
    setTitleEn("");
    setDescMl("");
    setDescEn("");
    setEligMl("");
    setEligEn("");
    setProcMl("");
    setProcEn("");
    setStartDate(fresh.start);
    setExpiryDate(fresh.expiry);
    setDocumentUrl("");
    setDocumentName("");
    setExternalUrl("");
  };

  const loadForEdit = (o: Offer) => {
    setEditingId(o.id);
    setTitleMl(o.title_ml);
    setTitleEn(o.title_en);
    setDescMl(o.description_ml);
    setDescEn(o.description_en);
    setEligMl(o.eligibility_ml);
    setEligEn(o.eligibility_en);
    setProcMl(o.procedure_ml);
    setProcEn(o.procedure_en);
    setStartDate(o.start_date);
    setExpiryDate(o.expiry_date);
    setDocumentUrl(o.document_url || "");
    setDocumentName(o.document_name || "");
    setExternalUrl(o.external_url || "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDocumentUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMsg(null);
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
        setMsg({ text: json.error || "Upload failed", kind: "error" });
        return;
      }
      setDocumentUrl(json.url || "");
      setDocumentName(json.fileName || file.name);
      setMsg({ text: "Guidelines PDF validated and attached.", kind: "success" });
    } catch {
      setMsg({ text: "Network error. Failed to upload guidelines PDF.", kind: "error" });
    }
  };

  const saveOffer = async (targetStatus: ContentStatus) => {
    if (formRef.current && !formRef.current.reportValidity()) return;
    if (expiryDate < startDate) {
      setMsg({ text: "Error: Expiry date must be on or after start date.", kind: "error" });
      return;
    }
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          collection: "offers",
          data: {
            ...(editingId ? { id: editingId } : {}),
            title_ml: titleMl,
            title_en: titleEn,
            description_ml: descMl,
            description_en: descEn,
            eligibility_ml: eligMl,
            eligibility_en: eligEn,
            procedure_ml: procMl,
            procedure_en: procEn,
            start_date: startDate,
            expiry_date: expiryDate,
            document_url: documentUrl || null,
            document_name: documentName || null,
            external_url: externalUrl.trim() || null,
            status: targetStatus,
          },
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { data?: Offer; error?: string };
      if (!res.ok) {
        setMsg({ text: json.error || "Save failed", kind: "error" });
        return;
      }
      if (targetStatus === "pending_approval" && json.data) {
        const apr = await submitApprovalRequest({
          entity_type: "offer",
          entity_id: json.data.id,
          entity_title: titleEn || titleMl,
        });
        if (!apr.ok) {
          setMsg({ text: apr.error, kind: "error" });
          router.refresh();
          return;
        }
      }
      reset();
      setMsg({ text: "Scheme saved successfully.", kind: "success" });
      router.refresh();
    } catch {
      setMsg({ text: "Network error. Failed to save scheme.", kind: "error" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this scheme? This action is logged.")) {
      return;
    }
    try {
      const res = await fetch(
        `/api/admin/content?collection=offers&id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        if (editingId === id) reset();
        setMsg({ text: "Scheme deleted.", kind: "success" });
        router.refresh();
      } else {
        const json = (await res.json().catch(() => ({}))) as { error?: string };
        setMsg({ text: json.error || "Delete failed", kind: "error" });
      }
    } catch {
      setMsg({ text: "Network error. Failed to delete scheme.", kind: "error" });
    }
  };

  return (
    <div className="space-y-6 overflow-x-hidden">
      <Card>
        <CardHeader>
          <CardTitle className="flex flex-wrap items-center justify-between gap-2">
            <span>{editingId ? "Edit Scheme / Offer" : "Add Scheme / Offer"}</span>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href="#records-list"
                className="inline-flex min-h-[44px] items-center rounded-lg border border-[#D7E0D9] px-3 text-xs font-semibold text-[#164B70] hover:bg-[#E7EFF5] xl:min-h-[38px]"
              >
                View List ({initialOffers.length})
              </a>
              {editingId && (
                <Button type="button" size="sm" variant="outline" onClick={reset}>
                  New Scheme
                </Button>
              )}
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form ref={formRef} onSubmit={(e) => e.preventDefault()} className="space-y-4">
          <StatusBanner message={msg} />
          <BilingualField
            label="Scheme Title"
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
            label="Eligibility Criteria"
            mlValue={eligMl}
            enValue={eligEn}
            onMlChange={setEligMl}
            onEnChange={setEligEn}
            multiline
            required
          />
          <BilingualField
            label="Application Procedure"
            mlValue={procMl}
            enValue={procEn}
            onMlChange={setProcMl}
            onEnChange={setProcEn}
            multiline
            required
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="min-w-0 space-y-1.5">
              <label htmlFor="offer-start-date" className="block text-sm font-semibold">Start Date</label>
              <Input
                id="offer-start-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="min-w-0 w-full"
              />
            </div>
            <div className="min-w-0 space-y-1.5">
              <label htmlFor="offer-expiry-date" className="block text-sm font-semibold">Expiry Date</label>
              <Input
                id="offer-expiry-date"
                type="date"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                className="min-w-0 w-full"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="offer-external-url" className="block text-sm font-semibold">
              Official Portal URL (optional)
            </label>
            <Input
              id="offer-external-url"
              type="url"
              value={externalUrl}
              onChange={(e) => setExternalUrl(e.target.value)}
              placeholder="https://wss.kseb.in"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border border-[#D7E0D9] bg-white px-4 py-2 text-sm font-semibold hover:bg-[#EEF2EE]">
              <Upload className="h-4 w-4 text-[#164B70]" aria-hidden="true" />
              <span>Attach Guidelines PDF</span>
              <input
                type="file"
                accept=".pdf,application/pdf"
                className="sr-only"
                onChange={handleDocumentUpload}
              />
            </label>
            {documentName && (
              <span className="text-sm font-medium text-[#176B45]">
                Attached: {documentName}
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-3">
            <Button type="button" variant="outline" disabled={saving} onClick={() => saveOffer("draft")}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Save Draft</span>
            </Button>
            <Button type="button" variant="secondary" disabled={saving} onClick={() => saveOffer("pending_approval")}>
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>Submit for Approval</span>
            </Button>
            {canPublish && (
              <Button type="button" disabled={saving} onClick={() => saveOffer("published")}>
                <span>Publish Scheme</span>
              </Button>
            )}
          </div>
          </form>
        </CardContent>
      </Card>

      <Card id="records-list">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle>Schemes & Offers ({initialOffers.length})</CardTitle>
          <Input
            type="search"
            value={listFilter}
            onChange={(e) => setListFilter(e.target.value)}
            placeholder="Filter schemes..."
            aria-label="Filter schemes"
            className="sm:max-w-xs"
          />
        </CardHeader>
        <CardContent className="space-y-3">
          {initialOffers
            .filter((o) => {
              const q = listFilter.trim().toLowerCase();
              if (!q) return true;
              return (
                o.title_en.toLowerCase().includes(q) ||
                o.title_ml.toLowerCase().includes(q) ||
                o.status.toLowerCase().includes(q)
              );
            })
            .map((o) => (
            <div
              key={o.id}
              className="flex flex-col gap-3 rounded-lg border border-[#D7E0D9] bg-[#F7F9F7] p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <Badge variant={o.status === "published" ? "default" : "muted"}>
                    {o.status}
                  </Badge>
                  <span className="text-xs text-[#526259]">
                    {o.start_date} → {o.expiry_date}
                  </span>
                </div>
                <p className="font-semibold text-[#17231D]">{o.title_en}</p>
                <p className="text-sm text-[#526259]">{o.title_ml}</p>
              </div>
              <div className="flex gap-2">
                <Button type="button" size="sm" variant="outline" onClick={() => loadForEdit(o)}>
                  Edit
                </Button>
                {canPublish && (
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    aria-label={`Delete scheme ${o.title_en}`}
                    onClick={() => handleDelete(o.id)}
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
