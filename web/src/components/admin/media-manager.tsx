"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Send, Trash2, Upload } from "lucide-react";
import { BilingualField } from "@/components/admin/bilingual-field";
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

  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [titleMl, setTitleMl] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [descMl, setDescMl] = useState("");
  const [descEn, setDescEn] = useState("");
  const [fileUrl, setFileUrl] = useState("/images/gallery-substation.svg");
  const [msg, setMsg] = useState<string | null>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const json = (await res.json()) as { url?: string; error?: string };
    if (!res.ok) {
      setMsg(json.error || "Upload failed");
      return;
    }
    setFileUrl(json.url || fileUrl);
    setMsg("Image validated and uploaded.");
  };

  const savePhoto = async (status: ContentStatus) => {
    const cat = categories.find((c) => c.id === categoryId) ?? categories[0];
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        collection: "media_assets",
        data: {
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
          status,
        },
      }),
    });
    const json = (await res.json()) as { data?: MediaAsset; error?: string };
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
          entity_type: "media_asset",
          entity_id: json.data.id,
          entity_title: titleEn || titleMl,
        }),
      });
    }
    setTitleMl("");
    setTitleEn("");
    setDescMl("");
    setDescEn("");
    setMsg("Photo asset saved.");
    router.refresh();
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Remove this media item?")) {
      return;
    }
    const res = await fetch(
      `/api/admin/content?collection=media_assets&id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    if (res.ok) router.refresh();
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Upload Photo Asset</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {msg && (
            <p className="rounded-lg bg-[#E6F2EC] p-3 text-sm font-medium text-[#176B45]">
              {msg}
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold">Category</label>
              <select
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
                <Upload className="h-4 w-4 text-[#164B70]" aria-hidden="true" />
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
            <Button type="button" variant="outline" onClick={() => savePhoto("draft")}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Save Draft</span>
            </Button>
            <Button type="button" variant="secondary" onClick={() => savePhoto("pending_approval")}>
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>Submit for Approval</span>
            </Button>
            {canPublish && (
              <Button type="button" onClick={() => savePhoto("published")}>
                <span>Publish Photo</span>
              </Button>
            )}
          </div>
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
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDelete(p.id)}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </Button>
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

  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [titleMl, setTitleMl] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [descMl, setDescMl] = useState("");
  const [descEn, setDescEn] = useState("");
  const [videoUrl, setVideoUrl] = useState("https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ");
  const [duration, setDuration] = useState("03:30");
  const [msg, setMsg] = useState<string | null>(null);

  const saveVideo = async (status: ContentStatus) => {
    const cat = categories.find((c) => c.id === categoryId) ?? categories[0];
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        collection: "videos",
        data: {
          category_id: cat.id,
          category_ml: cat.name_ml,
          category_en: cat.name_en,
          title_ml: titleMl,
          title_en: titleEn,
          description_ml: descMl,
          description_en: descEn,
          video_url: videoUrl,
          thumbnail_url: "/images/gallery-safety.svg",
          duration_label: duration,
          status,
        },
      }),
    });
    const json = (await res.json()) as { data?: VideoItem; error?: string };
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
          entity_type: "video",
          entity_id: json.data.id,
          entity_title: titleEn || titleMl,
        }),
      });
    }
    setTitleMl("");
    setTitleEn("");
    setDescMl("");
    setDescEn("");
    setMsg("Video item saved.");
    router.refresh();
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Remove this media item?")) {
      return;
    }
    const res = await fetch(
      `/api/admin/content?collection=videos&id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    if (res.ok) router.refresh();
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Add Video Item</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {msg && (
            <p className="rounded-lg bg-[#E6F2EC] p-3 text-sm font-medium text-[#176B45]">
              {msg}
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold">Category</label>
              <select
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
              <label className="block text-sm font-semibold">Embed Video URL</label>
              <Input
                type="url"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold">Duration</label>
              <Input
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
            <Button type="button" variant="outline" onClick={() => saveVideo("draft")}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Save Draft</span>
            </Button>
            <Button type="button" variant="secondary" onClick={() => saveVideo("pending_approval")}>
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>Submit for Approval</span>
            </Button>
            {canPublish && (
              <Button type="button" onClick={() => saveVideo("published")}>
                <span>Publish Video</span>
              </Button>
            )}
          </div>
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
                <Button
                  type="button"
                  size="sm"
                  variant="destructive"
                  onClick={() => handleDelete(v.id)}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </Button>
              </CardContent>
            </Card>
          ))}
      </div>
    </div>
  );
}
