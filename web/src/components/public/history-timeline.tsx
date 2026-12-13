"use client";

import React from "react";
import { Award, Info } from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import { pickLocalized } from "@/lib/i18n/dictionary";
import { Card, CardContent } from "@/components/ui/card";
import type { HistoryMilestone } from "@/types/cms";

export function HistoryTimeline({
  milestones,
}: {
  milestones: HistoryMilestone[];
}) {
  const { lang, t } = useLanguage();

  if (milestones.length === 0) {
    return (
      <Card>
        <CardContent className="flex items-center gap-3 p-8 text-[#526259]">
          <Info className="h-5 w-5 shrink-0" aria-hidden="true" />
          <p>{t.history.empty}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="relative space-y-6 before:absolute before:left-4 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#D7E0D9] sm:before:left-8">
      {milestones.map((item) => (
        <div key={item.id} className="relative pl-11 sm:pl-20">
          <div className="absolute left-0 top-1 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-[#176B45] text-[11px] font-bold text-white shadow-xs sm:h-16 sm:w-16 sm:text-base">
            {item.year}
          </div>

          <Card className="rounded-2xl border-[#D7E0D9] shadow-xs transition-all duration-200 hover:border-[#176B45]/45 hover:shadow-md">
            <CardContent className="grid gap-5 p-5 sm:p-6 md:grid-cols-12">
              <div className={item.photo_url ? "md:col-span-8 space-y-3" : "md:col-span-12 space-y-3"}>
                <h2 className="text-lg font-bold text-[#17231D] sm:text-xl">
                  {pickLocalized(
                    item as unknown as Record<string, unknown>,
                    "title",
                    lang
                  )}
                </h2>
                <p className="text-sm text-[#526259] sm:text-base leading-relaxed">
                  {pickLocalized(
                    item as unknown as Record<string, unknown>,
                    "description",
                    lang
                  )}
                </p>
                <div className="flex items-start gap-2 rounded-lg bg-[#E6F2EC] p-3 text-sm font-medium text-[#176B45]">
                  <Award className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    <strong>{t.history.achievementLabel}: </strong>
                    {pickLocalized(
                      item as unknown as Record<string, unknown>,
                      "achievement",
                      lang
                    )}
                  </span>
                </div>
              </div>

              {item.photo_url && (
                <div className="sm:max-w-sm md:col-span-4 md:max-w-none">
                  <div className="aspect-[3/2] overflow-hidden rounded-xl border border-[#D7E0D9] bg-[#EEF2EE]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.photo_url}
                      alt={pickLocalized(
                        item as unknown as Record<string, unknown>,
                        "title",
                        lang
                      )}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      ))}
    </div>
  );
}
