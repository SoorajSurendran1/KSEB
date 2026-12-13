"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Archive, Plus, Send, Trash2, Upload } from "lucide-react";
import { submitApprovalRequest } from "@/lib/admin-client";
import { BilingualField } from "@/components/admin/bilingual-field";
import { StatusBanner, type FeedbackState } from "@/components/admin/status-banner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type {
  ContentStatus,
  Department,
  Employee,
  StaffDesignation,
  UserRole,
} from "@/types/cms";

export function StaffManager({
  initialEmployees,
  departments,
  designations,
  userRole,
}: {
  initialEmployees: Employee[];
  departments: Department[];
  designations: StaffDesignation[];
  userRole: UserRole;
}) {
  const router = useRouter();
  const canPublish = userRole === "SUPER_ADMIN" || userRole === "APPROVER";
  const formRef = useRef<HTMLFormElement | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [nameMl, setNameMl] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [designationId, setDesignationId] = useState(designations[0]?.id ?? "");
  const [departmentId, setDepartmentId] = useState(departments[0]?.id ?? "");
  const [respMl, setRespMl] = useState("");
  const [respEn, setRespEn] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [transferNoteMl, setTransferNoteMl] = useState("");
  const [transferNoteEn, setTransferNoteEn] = useState("");
  const [displayOrder, setDisplayOrder] = useState(10);
  const [isArchived, setIsArchived] = useState(false);
  const [listFilter, setListFilter] = useState("");
  const [msg, setMsg] = useState<FeedbackState>(null);
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setNameMl("");
    setNameEn("");
    setDesignationId(designations[0]?.id ?? "");
    setDepartmentId(departments[0]?.id ?? "");
    setRespMl("");
    setRespEn("");
    setPhone("");
    setEmail("");
    setPhotoUrl("");
    setTransferNoteMl("");
    setTransferNoteEn("");
    setDisplayOrder(10);
    setIsArchived(false);
  };

  const loadForEdit = (emp: Employee) => {
    setEditingId(emp.id);
    setNameMl(emp.name_ml);
    setNameEn(emp.name_en);
    setDesignationId(emp.designation_id);
    setDepartmentId(emp.department_id);
    setRespMl(emp.responsibilities_ml);
    setRespEn(emp.responsibilities_en);
    setPhone(emp.official_phone || "");
    setEmail(emp.official_email || "");
    setPhotoUrl(emp.photo_url || "");
    setTransferNoteMl(emp.transfer_note_ml || "");
    setTransferNoteEn(emp.transfer_note_en || "");
    setDisplayOrder(emp.display_order);
    setIsArchived(emp.is_archived);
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
      setMsg({ text: "Staff photo validated and attached.", kind: "success" });
    } catch {
      setMsg({ text: "Network error. Failed to upload staff photo.", kind: "error" });
    }
  };

  const saveEmployee = async (status: ContentStatus) => {
    if (formRef.current && !formRef.current.reportValidity()) return;
    const des = designations.find((d) => d.id === designationId) ?? designations[0];
    const dep = departments.find((d) => d.id === departmentId) ?? departments[0];
    if (!des || !dep) {
      setMsg({
        text: "Departments and designations must be seeded in CMS before adding staff.",
        kind: "error",
      });
      return;
    }
    setSaving(true);
    setMsg(null);
    try {

      const res = await fetch("/api/admin/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          collection: "employees",
          data: {
            ...(editingId ? { id: editingId } : {}),
            name_ml: nameMl,
            name_en: nameEn,
            designation_id: des.id,
            designation_ml: des.title_ml,
            designation_en: des.title_en,
            hierarchy_level: des.hierarchy_level,
            department_id: dep.id,
            department_ml: dep.name_ml,
            department_en: dep.name_en,
            responsibilities_ml: respMl,
            responsibilities_en: respEn,
            photo_url: photoUrl || null,
            official_phone: phone || null,
            official_email: email || null,
            display_order: Number(displayOrder) || 10,
            is_archived: isArchived,
            transfer_note_ml: transferNoteMl || null,
            transfer_note_en: transferNoteEn || null,
            status,
          },
        }),
      });

      const json = (await res.json().catch(() => ({}))) as { data?: Employee; error?: string };
      if (!res.ok) {
        setMsg({ text: json.error || "Save failed", kind: "error" });
        return;
      }

      if (status === "pending_approval" && json.data) {
        const apr = await submitApprovalRequest({
          entity_type: "employee",
          entity_id: json.data.id,
          entity_title: nameEn || nameMl,
        });
        if (!apr.ok) {
          setMsg({ text: apr.error, kind: "error" });
          router.refresh();
          return;
        }
      }

      resetForm();
      setMsg({ text: "Staff record saved.", kind: "success" });
      router.refresh();
    } catch {
      setMsg({ text: "Network error. Failed to save staff record.", kind: "error" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Remove this staff profile? This action is logged.")) {
      return;
    }
    try {
      const res = await fetch(
        `/api/admin/content?collection=employees&id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        if (editingId === id) resetForm();
        setMsg({ text: "Staff record removed.", kind: "success" });
        router.refresh();
      } else {
        const json = (await res.json().catch(() => ({}))) as { error?: string };
        setMsg({ text: json.error || "Delete failed", kind: "error" });
      }
    } catch {
      setMsg({ text: "Network error. Failed to delete staff record.", kind: "error" });
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex flex-wrap items-center justify-between gap-2">
            <span>{editingId ? "Edit Staff Profile" : "Add Staff Member"}</span>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href="#records-list"
                className="inline-flex min-h-[44px] items-center rounded-lg border border-[#D7E0D9] px-3 text-xs font-semibold text-[#164B70] hover:bg-[#E7EFF5] xl:min-h-[38px]"
              >
                View List ({initialEmployees.length})
              </a>
              {editingId && (
                <Button type="button" size="sm" variant="outline" onClick={resetForm}>
                  New Staff
                </Button>
              )}
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form ref={formRef} onSubmit={(e) => e.preventDefault()} className="space-y-4">
          <StatusBanner message={msg} />
          <BilingualField
            label="Employee Name"
            mlValue={nameMl}
            enValue={nameEn}
            onMlChange={setNameMl}
            onEnChange={setNameEn}
            required
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label htmlFor="staff-designation" className="block text-sm font-semibold">Designation (Hierarchy)</label>
              <select
                id="staff-designation"
                value={designationId}
                onChange={(e) => setDesignationId(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-[#D7E0D9] bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#176B45]"
              >
                {designations.map((d) => (
                  <option key={d.id} value={d.id}>
                    L{d.hierarchy_level}: {d.title_en}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="staff-department" className="block text-sm font-semibold">Department</label>
              <select
                id="staff-department"
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-[#D7E0D9] bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#176B45]"
              >
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name_en}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="staff-display-order" className="block text-sm font-semibold">Display Order</label>
              <Input
                id="staff-display-order"
                type="number"
                min={1}
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value))}
              />
            </div>
          </div>

          <BilingualField
            label="Responsibilities"
            mlValue={respMl}
            enValue={respEn}
            onMlChange={setRespMl}
            onEnChange={setRespEn}
            multiline
            required
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label htmlFor="staff-phone" className="block text-sm font-semibold">Official Phone</label>
              <Input id="staff-phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="staff-email" className="block text-sm font-semibold">Official Email</label>
              <Input id="staff-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="flex items-end pb-2">
              <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={isArchived}
                  onChange={(e) => setIsArchived(e.target.checked)}
                  className="h-5 w-5 accent-[#176B45]"
                />
                <span>Transferred / Archived</span>
              </label>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border border-[#D7E0D9] bg-white px-4 py-2 text-sm font-semibold hover:bg-[#EEF2EE]">
              <Upload className="h-4 w-4 text-[#164B70]" aria-hidden="true" />
              <span>Upload Staff Photo (Optional)</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="sr-only"
                onChange={handlePhotoUpload}
              />
            </label>
            {photoUrl && (
              <span className="text-sm font-medium text-[#176B45]">
                Profile photo attached
              </span>
            )}
          </div>

          {isArchived && (
            <BilingualField
              label="Transfer / Retirement Note"
              mlValue={transferNoteMl}
              enValue={transferNoteEn}
              onMlChange={setTransferNoteMl}
              onEnChange={setTransferNoteEn}
            />
          )}

          <div className="flex flex-wrap gap-3">
            <Button type="button" variant="outline" disabled={saving} onClick={() => saveEmployee("draft")}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Save Draft</span>
            </Button>
            <Button type="button" variant="secondary" disabled={saving} onClick={() => saveEmployee("pending_approval")}>
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>Submit for Approval</span>
            </Button>
            {canPublish && (
              <Button type="button" disabled={saving} onClick={() => saveEmployee("published")}>
                <span>Publish Profile</span>
              </Button>
            )}
          </div>
          </form>
        </CardContent>
      </Card>

      <Card id="records-list">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle>Staff Directory ({initialEmployees.length})</CardTitle>
          <Input
            type="search"
            value={listFilter}
            onChange={(e) => setListFilter(e.target.value)}
            placeholder="Filter staff..."
            aria-label="Filter staff"
            className="sm:max-w-xs"
          />
        </CardHeader>
        <CardContent className="space-y-3">
          {initialEmployees
            .filter((emp) => {
              const q = listFilter.trim().toLowerCase();
              if (!q) return true;
              return (
                emp.name_en.toLowerCase().includes(q) ||
                emp.name_ml.toLowerCase().includes(q) ||
                emp.designation_en.toLowerCase().includes(q) ||
                emp.department_en.toLowerCase().includes(q)
              );
            })
            .map((emp) => (
            <div
              key={emp.id}
              className="flex flex-col gap-3 rounded-lg border border-[#D7E0D9] bg-[#F7F9F7] p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <Badge variant="secondary">Level {emp.hierarchy_level}</Badge>
                  <Badge variant={emp.is_archived ? "muted" : "default"}>
                    {emp.is_archived ? "Archived / Transferred" : emp.status}
                  </Badge>
                </div>
                <p className="font-semibold text-[#17231D]">
                  {emp.name_en} — {emp.designation_en}
                </p>
                <p className="text-sm text-[#526259]">
                  {emp.name_ml} • {emp.department_en}
                </p>
              </div>
              <div className="flex gap-2">
                <Button type="button" size="sm" variant="outline" onClick={() => loadForEdit(emp)}>
                  Edit
                </Button>
                {canPublish && (
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    aria-label={`${emp.is_archived ? "Delete" : "Remove"} staff member ${emp.name_en}`}
                    onClick={() => handleDelete(emp.id)}
                  >
                    {emp.is_archived ? <Trash2 className="h-4 w-4" aria-hidden="true" /> : <Archive className="h-4 w-4" aria-hidden="true" />}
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
