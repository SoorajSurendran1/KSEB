"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ExternalLink, Save, Send } from "lucide-react";
import { submitApprovalRequest } from "@/lib/admin-client";
import { BilingualField } from "@/components/admin/bilingual-field";
import { StatusBanner, type FeedbackState } from "@/components/admin/status-banner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ContentStatus, PageContent, UserRole } from "@/types/cms";

export function PagesManager({
  initialPages,
  userRole,
}: {
  initialPages: PageContent[];
  userRole: UserRole;
}) {
  const router = useRouter();
  const canPublish = userRole === "SUPER_ADMIN" || userRole === "APPROVER";
  const formRef = useRef<HTMLFormElement | null>(null);
  const [selectedSlug, setSelectedSlug] = useState(initialPages[0]?.slug ?? "");
  const page = initialPages.find((p) => p.slug === selectedSlug) ?? initialPages[0];

  const [titleMl, setTitleMl] = useState(page?.title_ml ?? "");
  const [titleEn, setTitleEn] = useState(page?.title_en ?? "");
  const [subMl, setSubMl] = useState(page?.subtitle_ml ?? "");
  const [subEn, setSubEn] = useState(page?.subtitle_en ?? "");
  const [bodyMl, setBodyMl] = useState(page?.body_ml ?? "");
  const [bodyEn, setBodyEn] = useState(page?.body_en ?? "");
  const [missionMl, setMissionMl] = useState(page?.mission_ml ?? "");
  const [missionEn, setMissionEn] = useState(page?.mission_en ?? "");
  const [visionMl, setVisionMl] = useState(page?.vision_ml ?? "");
  const [visionEn, setVisionEn] = useState(page?.vision_en ?? "");
  const [msg, setMsg] = useState<FeedbackState>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!page) return;
    setTitleMl(page.title_ml);
    setTitleEn(page.title_en);
    setSubMl(page.subtitle_ml);
    setSubEn(page.subtitle_en);
    setBodyMl(page.body_ml);
    setBodyEn(page.body_en);
    setMissionMl(page.mission_ml ?? "");
    setMissionEn(page.mission_en ?? "");
    setVisionMl(page.vision_ml ?? "");
    setVisionEn(page.vision_en ?? "");
  }, [page]);

  if (!page) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-[#526259]">
          No editable pages found.
        </CardContent>
      </Card>
    );
  }

  const handleSelectPage = (slug: string) => {
    setSelectedSlug(slug);
    const next = initialPages.find((p) => p.slug === slug);
    if (!next) return;
    setTitleMl(next.title_ml);
    setTitleEn(next.title_en);
    setSubMl(next.subtitle_ml);
    setSubEn(next.subtitle_en);
    setBodyMl(next.body_ml);
    setBodyEn(next.body_en);
    setMissionMl(next.mission_ml ?? "");
    setMissionEn(next.mission_en ?? "");
    setVisionMl(next.vision_ml ?? "");
    setVisionEn(next.vision_en ?? "");
    setMsg(null);
  };

  const savePage = async (status: ContentStatus) => {
    if (formRef.current && !formRef.current.reportValidity()) return;
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          collection: "pages",
          data: {
            id: page.id,
            slug: page.slug,
            title_ml: titleMl,
            title_en: titleEn,
            subtitle_ml: subMl,
            subtitle_en: subEn,
            body_ml: bodyMl,
            body_en: bodyEn,
            mission_ml: missionMl,
            mission_en: missionEn,
            vision_ml: visionMl,
            vision_en: visionEn,
            status,
          },
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { data?: PageContent; error?: string };
      if (!res.ok) {
        setMsg({ text: json.error || "Save failed", kind: "error" });
        return;
      }
      if (status === "pending_approval" && json.data) {
        const apr = await submitApprovalRequest({
          entity_type: "page",
          entity_id: json.data.id,
          entity_title: titleEn || `/${page.slug}`,
        });
        if (!apr.ok) {
          setMsg({ text: apr.error, kind: "error" });
          router.refresh();
          return;
        }
      }
      setMsg({ text: "Page content updated.", kind: "success" });
      router.refresh();
    } catch {
      setMsg({ text: "Network error. Failed to update page content.", kind: "error" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex flex-wrap items-center justify-between gap-2">
          <span>Edit Page: /{page.slug}</span>
          <div className="flex flex-wrap items-center gap-2">
            {initialPages.length > 1 && (
              <select
                aria-label="Select page"
                value={page.slug}
                onChange={(e) => handleSelectPage(e.target.value)}
                className="min-h-[44px] rounded-lg border border-[#D7E0D9] bg-white px-3 text-sm font-medium xl:min-h-[38px]"
              >
                {initialPages.map((p) => (
                  <option key={p.id} value={p.slug}>
                    /{p.slug} — {p.title_en}
                  </option>
                ))}
              </select>
            )}
            <Button asChild variant="outline" size="sm">
              <Link href={`/${page.slug}`} target="_blank">
                <span>Preview Page</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form ref={formRef} onSubmit={(e) => e.preventDefault()} className="space-y-4">
        <StatusBanner message={msg} />
        <BilingualField
          label="Page Title"
          mlValue={titleMl}
          enValue={titleEn}
          onMlChange={setTitleMl}
          onEnChange={setTitleEn}
          required
        />
        <BilingualField
          label="Subtitle"
          mlValue={subMl}
          enValue={subEn}
          onMlChange={setSubMl}
          onEnChange={setSubEn}
        />
        <BilingualField
          label="Body Content"
          mlValue={bodyMl}
          enValue={bodyEn}
          onMlChange={setBodyMl}
          onEnChange={setBodyEn}
          multiline
          required
        />
        <BilingualField
          label="Mission Statement"
          mlValue={missionMl}
          enValue={missionEn}
          onMlChange={setMissionMl}
          onEnChange={setMissionEn}
          multiline
        />
        <BilingualField
          label="Vision Statement"
          mlValue={visionMl}
          enValue={visionEn}
          onMlChange={setVisionMl}
          onEnChange={setVisionEn}
          multiline
        />
        <div className="flex flex-wrap gap-3">
          <Button type="button" variant="outline" disabled={saving} onClick={() => savePage("draft")}>
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>Save Draft</span>
          </Button>
          <Button type="button" variant="secondary" disabled={saving} onClick={() => savePage("pending_approval")}>
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>Submit for Approval</span>
          </Button>
          {canPublish && (
            <Button type="button" disabled={saving} onClick={() => savePage("published")}>
              <span>Publish Page</span>
            </Button>
          )}
        </div>
        </form>
      </CardContent>
    </Card>
  );
}
