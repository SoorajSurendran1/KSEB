"use client";

import React from "react";
import { Compass, Eye, History } from "lucide-react";
import Link from "next/link";
import { useLanguage } from "@/components/providers/language-provider";
import { pickLocalized } from "@/lib/i18n/dictionary";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { MediaAsset, PageContent } from "@/types/cms";

export function AboutContent({
  page,
  photos,
}: {
  page: PageContent | null;
  photos: MediaAsset[];
}) {
  const { lang, t } = useLanguage();

  return (
    <div className="space-y-8">
      {page && (
        <div className="rounded-2xl border border-[#D7E0D9] bg-white p-6 sm:p-8">
          <div className="space-y-4 text-base text-[#17231D] leading-relaxed whitespace-pre-line">
            {pickLocalized(
              page as unknown as Record<string, unknown>,
              "body",
              lang
            )}
          </div>
        </div>
      )}

      {page && (
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="border-[#BFE0CE]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-[#176B45]">
                <Compass className="h-5 w-5" aria-hidden="true" />
                <span>{t.about.missionTitle}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="text-base text-[#17231D] leading-relaxed">
              {pickLocalized(
                page as unknown as Record<string, unknown>,
                "mission",
                lang
              )}
            </CardContent>
          </Card>

          <Card className="border-[#C0D5E4]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-[#164B70]">
                <Eye className="h-5 w-5" aria-hidden="true" />
                <span>{t.about.visionTitle}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="text-base text-[#17231D] leading-relaxed">
              {pickLocalized(
                page as unknown as Record<string, unknown>,
                "vision",
                lang
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {photos.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-3">
          {photos.slice(0, 3).map((p) => (
            <div
              key={p.id}
              className="overflow-hidden rounded-xl border border-[#D7E0D9] bg-white"
            >
              <div className="aspect-[3/2] bg-[#EEF2EE]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.thumbnail_url}
                  alt={pickLocalized(
                    p as unknown as Record<string, unknown>,
                    "alt",
                    lang
                  )}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <p className="p-3 text-sm font-medium text-[#17231D]">
                {pickLocalized(
                  p as unknown as Record<string, unknown>,
                  "title",
                  lang
                )}
              </p>
            </div>
          ))}
        </div>
      )}

      <div>
        <Button asChild variant="secondary">
          <Link href="/history">
            <History className="h-4 w-4" aria-hidden="true" />
            <span>{t.home.viewHistory}</span>
          </Link>
        </Button>
      </div>
    </div>
  );
}
