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
import type {
  ContentStatus,
  GalleryCategory,
  MediaAsset,
  UserRole,
  VideoItem,
} from "@/types/cms";

export function PhotoGalleryManager({
  initialPhotos,
  categories,
  userRole,
}: {
  initialPhotos: MediaAsset[];
  categories: GalleryCategory[];
  userRole: UserRole;
}) {
  const router = useRouter();
  const canPublish = userRole === "SUPER_ADMIN" || userRole === "APPROVER";
  const canDelete = canPublish || userRole === "MEDIA_MANAGER";
  const formRef = useRef<HTMLFormElement | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [titleMl, setTitleMl] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [descMl, setDescMl] = useState("");
  const [descEn, setDescEn] = useState("");
  const [fileUrl, setFileUrl] = useState("/images/gallery-substation.svg");
  const [mimeType, setMimeType] = useState("image/svg+xml");
  const [sizeBytes, setSizeBytes] = useState(0);
  const [msg, setMsg] = useState<FeedbackState>(null);
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setCategoryId(categories[0]?.id ?? "");
    setTitleMl("");
    setTitleEn("");
    setDescMl("");
    setDescEn("");
    setFileUrl("/images/gallery-substation.svg");
    setMimeType("image/svg+xml");
    setSizeBytes(0);
  };

  const loadForEdit = (p: MediaAsset) => {
    setEditingId(p.id);
    setCategoryId(p.category_id);
    setTitleMl(p.title_ml);
    setTitleEn(p.title_en);
    setDescMl(p.description_ml);
    setDescEn(p.description_en);
    setFileUrl(p.file_url);
    setMimeType(p.mime_type || "image/jpeg");
    setSizeBytes(p.file_size_bytes || 0);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMsg(null);
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = (await res.json().catch(() => ({}))) as {
        url?: string;
        mimeType?: string;
        sizeBytes?: number;
        error?: string;
      };
      if (!res.ok) {
        setMsg({ text: json.error || "Upload failed", kind: "error" });
        return;
      }
      setFileUrl(json.url || fileUrl);
      if (json.mimeType) setMimeType(json.mimeType);
      if (typeof json.sizeBytes === "number") setSizeBytes(json.sizeBytes);
      setMsg({ text: "Image validated and uploaded.", kind: "success" });
    } catch {
      setMsg({ text: "Network error. Failed to upload image.", kind: "error" });
    }
  };

  const savePhoto = async (status: ContentStatus) => {
    if (formRef.current && !formRef.current.reportValidity()) return;
    const cat = categories.find((c) => c.id === categoryId) ?? categories[0];
    if (!cat) {
      setMsg({
        text: "Gallery categories must be seeded in CMS before uploading photos.",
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
          collection: "media_assets",
          data: {
            ...(editingId ? { id: editingId } : {}),
            category_id: cat.id,
            category_ml: cat.name_ml,
            category_en: cat.name_en,
            title_ml: titleMl,
            title_en: titleEn,
            description_ml: descMl,
            description_en: descEn,
            alt_ml: titleMl,
            alt_en: titleEn,
            file_url: fileUrl,
            thumbnail_url: fileUrl,
            mime_type: mimeType,
            file_size_bytes: sizeBytes,
            status,
          },
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { data?: MediaAsset; error?: string };
      if (!res.ok) {
        setMsg({ text: json.error || "Save failed", kind: "error" });
        return;
      }
      if (status === "pending_approval" && json.data) {
        const apr = await submitApprovalRequest({
          entity_type: "media_asset",
          entity_id: json.data.id,
          entity_title: titleEn || titleMl,
        });
        if (!apr.ok) {
          setMsg({ text: apr.error, kind: "error" });
          router.refresh();
          return;
        }
      }
      resetForm();
      setMsg({ text: "Photo asset saved.", kind: "success" });
      router.refresh();
    } catch {
      setMsg({ text: "Network error. Failed to save photo asset.", kind: "error" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Remove this media item?")) {
      return;
    }
    try {
      const res = await fetch(
        `/api/admin/content?collection=media_assets&id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        if (editingId === id) resetForm();
        setMsg({ text: "Photo asset removed.", kind: "success" });
        router.refresh();
      } else {
        const json = (await res.json().catch(() => ({}))) as { error?: string };
        setMsg({ text: json.error || "Delete failed", kind: "error" });
      }
    } catch {
      setMsg({ text: "Network error. Failed to delete photo asset.", kind: "error" });
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between gap-2">
            <span>{editingId ? "Edit Photo Asset" : "Upload Photo Asset"}</span>
            {editingId && (
              <Button type="button" size="sm" variant="outline" onClick={resetForm}>
                New Photo
              </Button>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form ref={formRef} onSubmit={(e) => e.preventDefault()} className="space-y-4">
          <StatusBanner message={msg} />
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="photo-category" className="block text-sm font-semibold">Category</label>
              <select
                id="photo-category"
                aria-label="Media Category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-[#D7E0D9] bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#176B45]"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name_en}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end">
              <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border border-[#D7E0D9] bg-white px-4 py-2 text-sm font-semibold hover:bg-[#EEF2EE]">
                <Upload className="h-4 w-4 shrink-0 text-[#164B70]" aria-hidden="true" />
                <span>Select Image (JPEG/PNG/WebP/AVIF)</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  className="sr-only"
                  onChange={handleUpload}
                />
              </label>
            </div>
          </div>

          <BilingualField
            label="Photo Title"
            mlValue={titleMl}
            enValue={titleEn}
            onMlChange={setTitleMl}
            onEnChange={setTitleEn}
            required
          />
          <BilingualField
            label="Caption / Description"
            mlValue={descMl}
            enValue={descEn}
            onMlChange={setDescMl}
            onEnChange={setDescEn}
            multiline
          />

          <div className="flex flex-wrap gap-3">
            <Button type="button" variant="outline" disabled={saving} onClick={() => savePhoto("draft")}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Save Draft</span>
            </Button>
            <Button type="button" variant="secondary" disabled={saving} onClick={() => savePhoto("pending_approval")}>
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>Submit for Approval</span>
            </Button>
            {canPublish && (
              <Button type="button" disabled={saving} onClick={() => savePhoto("published")}>
                <span>Publish Photo</span>
              </Button>
            )}
          </div>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {initialPhotos
          .filter((p) => !p.deleted_at)
          .map((p) => (
            <Card key={p.id} className="overflow-hidden">
              <div className="aspect-[3/2] bg-[#EEF2EE]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.thumbnail_url}
                  alt={p.alt_en}
                  className="h-full w-full object-cover"
                />
              </div>
              <CardContent className="space-y-2 p-4">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="default">{p.status}</Badge>
                  <div className="flex gap-1.5">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => loadForEdit(p)}
                    >
                      Edit
                    </Button>
                    {canDelete && (
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        aria-label={`Delete photo ${p.title_en}`}
                        onClick={() => handleDelete(p.id)}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    )}
                  </div>
                </div>
                <p className="font-semibold text-[#17231D]">{p.title_en}</p>
                <p className="text-xs text-[#526259]">{p.title_ml}</p>
              </CardContent>
            </Card>
          ))}
      </div>
    </div>
  );
}

export function VideoGalleryManager({
  initialVideos,
  categories,
  userRole,
}: {
  initialVideos: VideoItem[];
  categories: GalleryCategory[];
  userRole: UserRole;
}) {
  const router = useRouter();
  const canPublish = userRole === "SUPER_ADMIN" || userRole === "APPROVER";
  const canDelete = canPublish || userRole === "MEDIA_MANAGER";
  const formRef = useRef<HTMLFormElement | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [titleMl, setTitleMl] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [descMl, setDescMl] = useState("");
  const [descEn, setDescEn] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [duration, setDuration] = useState("03:30");
  const [msg, setMsg] = useState<FeedbackState>(null);
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setCategoryId(categories[0]?.id ?? "");
    setTitleMl("");
    setTitleEn("");
    setDescMl("");
    setDescEn("");
    setVideoUrl("");
    setDuration("03:30");
  };

  const loadForEdit = (v: VideoItem) => {
    setEditingId(v.id);
    setCategoryId(v.category_id);
    setTitleMl(v.title_ml);
    setTitleEn(v.title_en);
    setDescMl(v.description_ml);
    setDescEn(v.description_en);
    setVideoUrl(v.video_url);
    setDuration(v.duration_label);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const pickVideoThumb = (cat: GalleryCategory) => {
    if (cat.id === "gc-infra" || cat.slug === "infrastructure") {
      return "/images/gallery-substation.svg";
    }
    if (cat.id === "gc-events" || cat.slug === "events") {
      return "/images/gallery-solar.svg";
    }
    return "/images/gallery-safety.svg";
  };

  const saveVideo = async (status: ContentStatus) => {
    if (formRef.current && !formRef.current.reportValidity()) return;
    const cat = categories.find((c) => c.id === categoryId) ?? categories[0];
    if (!cat) {
      setMsg({
        text: "Gallery categories must be seeded in CMS before adding videos.",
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
          collection: "videos",
          data: {
            ...(editingId ? { id: editingId } : {}),
            category_id: cat.id,
            category_ml: cat.name_ml,
            category_en: cat.name_en,
            title_ml: titleMl,
            title_en: titleEn,
            description_ml: descMl,
            description_en: descEn,
            video_url: videoUrl,
            thumbnail_url: pickVideoThumb(cat),
            duration_label: duration,
            status,
          },
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { data?: VideoItem; error?: string };
      if (!res.ok) {
        setMsg({ text: json.error || "Save failed", kind: "error" });
        return;
      }
      if (status === "pending_approval" && json.data) {
        const apr = await submitApprovalRequest({
          entity_type: "video",
          entity_id: json.data.id,
          entity_title: titleEn || titleMl,
        });
        if (!apr.ok) {
          setMsg({ text: apr.error, kind: "error" });
          router.refresh();
          return;
        }
      }
      resetForm();
      setMsg({ text: "Video item saved.", kind: "success" });
      router.refresh();
    } catch {
      setMsg({ text: "Network error. Failed to save video item.", kind: "error" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Remove this media item?")) {
      return;
    }
    try {
      const res = await fetch(
        `/api/admin/content?collection=videos&id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        if (editingId === id) resetForm();
        setMsg({ text: "Video item removed.", kind: "success" });
        router.refresh();
      } else {
        const json = (await res.json().catch(() => ({}))) as { error?: string };
        setMsg({ text: json.error || "Delete failed", kind: "error" });
      }
    } catch {
      setMsg({ text: "Network error. Failed to delete video item.", kind: "error" });
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between gap-2">
            <span>{editingId ? "Edit Video Item" : "Add Video Item"}</span>
            {editingId && (
              <Button type="button" size="sm" variant="outline" onClick={resetForm}>
                New Video
              </Button>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form ref={formRef} onSubmit={(e) => e.preventDefault()} className="space-y-4">
          <StatusBanner message={msg} />
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label htmlFor="video-category" className="block text-sm font-semibold">Category</label>
              <select
                id="video-category"
                aria-label="Media Category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-[#D7E0D9] bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#176B45]"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name_en}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="video-embed-url" className="block text-sm font-semibold">Embed Video URL</label>
              <Input
                id="video-embed-url"
                type="url"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://www.youtube-nocookie.com/embed/..."
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="video-duration" className="block text-sm font-semibold">Duration</label>
              <Input
                id="video-duration"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
              />
            </div>
          </div>

          <BilingualField
            label="Video Title"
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
          />

          <div className="flex flex-wrap gap-3">
            <Button type="button" variant="outline" disabled={saving} onClick={() => saveVideo("draft")}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Save Draft</span>
            </Button>
            <Button type="button" variant="secondary" disabled={saving} onClick={() => saveVideo("pending_approval")}>
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>Submit for Approval</span>
            </Button>
            {canPublish && (
              <Button type="button" disabled={saving} onClick={() => saveVideo("published")}>
                <span>Publish Video</span>
              </Button>
            )}
          </div>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        {initialVideos
          .filter((v) => !v.deleted_at)
          .map((v) => (
            <Card key={v.id}>
              <CardContent className="flex items-center justify-between gap-3 p-4">
                <div>
                  <Badge variant="secondary" className="mb-1">
                    {v.status} • {v.duration_label}
                  </Badge>
                  <p className="font-semibold text-[#17231D]">{v.title_en}</p>
                  <p className="text-xs text-[#526259]">{v.title_ml}</p>
                </div>
                <div className="flex gap-1.5">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => loadForEdit(v)}
                  >
                    Edit
                  </Button>
                  {canDelete && (
                    <Button
                      type="button"
                      size="sm"
                      variant="destructive"
                      aria-label={`Delete video ${v.title_en}`}
                      onClick={() => handleDelete(v.id)}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
      </div>
    </div>
  );
}
