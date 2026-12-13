"use client";

import React from "react";
import { Compass, Eye, History, Info } from "lucide-react";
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
      {page ? (
        <>
          <div className="rounded-2xl border border-[#D7E0D9] bg-white p-6 shadow-xs sm:p-8">
            <div className="max-w-4xl space-y-4 text-base text-[#17231D] leading-relaxed whitespace-pre-line">
              {pickLocalized(
                page as unknown as Record<string, unknown>,
                "body",
                lang
              )}
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <Card className="rounded-2xl border-[#BFE0CE] shadow-xs">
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

            <Card className="rounded-2xl border-[#C0D5E4] shadow-xs">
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
        </>
      ) : (
        <Card className="rounded-2xl border-[#D7E0D9]">
          <CardContent className="flex items-center gap-3 p-8 text-[#526259]">
            <Info className="h-5 w-5 shrink-0" aria-hidden="true" />
            <p>
              {lang === "ml"
                ? "ഓഫീസ് വിവരണം ഉടൻ അപ്ഡേറ്റ് ചെയ്യുന്നതാണ്."
                : "Office profile content is currently being updated."}
            </p>
          </CardContent>
        </Card>
      )}

      {photos.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {photos.slice(0, 3).map((p) => (
            <Link
              key={p.id}
              href="/gallery"
              className="group overflow-hidden rounded-2xl border border-[#D7E0D9] bg-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#176B45]/45 hover:shadow-md"
            >
              <div className="aspect-[3/2] overflow-hidden bg-[#EEF2EE]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.thumbnail_url}
                  alt={pickLocalized(
                    p as unknown as Record<string, unknown>,
                    "alt",
                    lang
                  )}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <p className="p-3 text-sm font-semibold text-[#17231D] group-hover:text-[#176B45] transition-colors">
                {pickLocalized(
                  p as unknown as Record<string, unknown>,
                  "title",
                  lang
                )}
              </p>
            </Link>
          ))}
        </div>
      )}

      <div>
        <Button asChild variant="secondary" className="rounded-full">
          <Link href="/history">
            <History className="h-4 w-4" aria-hidden="true" />
            <span>{t.home.viewHistory}</span>
          </Link>
        </Button>
      </div>
    </div>
  );
}
