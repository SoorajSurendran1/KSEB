"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ExternalLink, Save } from "lucide-react";
import { BilingualField } from "@/components/admin/bilingual-field";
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
  const page = initialPages[0];

  const [titleMl, setTitleMl] = useState(page?.title_ml ?? "");
  const [titleEn, setTitleEn] = useState(page?.title_en ?? "");
  const [subMl, setSubMl] = useState(page?.subtitle_ml ?? "");
  const [subEn, setSubEn] = useState(page?.subtitle_en ?? "");
  const [bodyMl, setBodyMl] = useState(page?.body_ml ?? "");
  const [bodyEn, setBodyEn] = useState(page?.body_en ?? "");
  const [msg, setMsg] = useState<string | null>(null);

  if (!page) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-[#526259]">
          No editable pages found.
        </CardContent>
      </Card>
    );
  }

  const savePage = async (status: ContentStatus) => {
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
          status,
        },
      }),
    });
    if (!res.ok) {
      const json = (await res.json()) as { error?: string };
      setMsg(json.error || "Save failed");
      return;
    }
    setMsg("Page content updated.");
    router.refresh();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between gap-2">
          <span>Edit Page: /{page.slug}</span>
          <Button asChild variant="outline" size="sm">
            <Link href={`/${page.slug}`} target="_blank">
              <span>Preview Page</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {msg && (
          <p className="rounded-lg bg-[#E6F2EC] p-3 text-sm font-medium text-[#176B45]">
            {msg}
          </p>
        )}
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
        <div className="flex gap-3">
          <Button type="button" variant="outline" onClick={() => savePage("draft")}>
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>Save Draft</span>
          </Button>
          {canPublish && (
            <Button type="button" onClick={() => savePage("published")}>
              <span>Publish Page</span>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
