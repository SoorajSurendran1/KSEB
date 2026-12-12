"use client";

import React, { useMemo, useState } from "react";
import { AlertTriangle, Calendar, FileDown, Info, Search } from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import { pickLocalized } from "@/lib/i18n/dictionary";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { Announcement, AnnouncementCategory } from "@/types/cms";

const CATEGORIES: AnnouncementCategory[] = [
  "notice",
  "power_outage",
  "circular",
  "office_update",
  "safety",
];

export function NewsBrowser({
  announcements,
  initialQuery = "",
}: {
  announcements: Announcement[];
  initialQuery?: string;
}) {
  const { lang, t } = useLanguage();
  const [search, setSearch] = useState(initialQuery);
  const [category, setCategory] = useState<AnnouncementCategory | "all">("all");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return announcements.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (!q) return true;
      const haystack = [
        item.title_ml,
        item.title_en,
        item.summary_ml,
        item.summary_en,
        item.body_ml,
        item.body_en,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [announcements, search, category]);

  return (
    <div className="space-y-6">
      {/* Search + Category Filter */}
      <div className="flex flex-col gap-4 rounded-xl border border-[#D7E0D9] bg-white p-4 sm:p-5">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64736A]"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.news.searchPlaceholder}
            aria-label={t.news.searchPlaceholder}
            className="pl-10"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant={category === "all" ? "default" : "outline"}
            onClick={() => setCategory("all")}
          >
            {t.news.allCategories}
          </Button>
          {CATEGORIES.map((cat) => (
            <Button
              key={cat}
              type="button"
              size="sm"
              variant={category === cat ? "default" : "outline"}
              onClick={() => setCategory(cat)}
            >
              {t.news.categories[cat]}
            </Button>
          ))}
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <Card>
          <CardContent className="flex items-center gap-3 p-8 text-[#526259]">
            <Info className="h-5 w-5 shrink-0" aria-hidden="true" />
            <p>{t.news.empty}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => (
            <Card
              key={item.id}
              className={
                item.is_urgent
                  ? "border-[var(--kseb-warning-border)] border-l-4 bg-[var(--kseb-warning-bg)]/45"
                  : ""
              }
            >
              <CardContent className="space-y-3 p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={item.is_urgent ? "highlight" : "secondary"}>
                      {item.is_urgent && (
                        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{t.news.categories[item.category]}</span>
                    </Badge>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#526259]">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    {t.news.publishedOn}: {formatDate(item.published_at, lang)}
                  </span>
                </div>

                <h2 className="text-lg font-bold text-[#17231D] sm:text-xl">
                  {pickLocalized(
                    item as unknown as Record<string, unknown>,
                    "title",
                    lang
                  )}
                </h2>

                <p className="text-sm text-[#17231D] sm:text-base leading-relaxed whitespace-pre-line">
                  {pickLocalized(
                    item as unknown as Record<string, unknown>,
                    "body",
                    lang
                  )}
                </p>

                {item.attachment_url && (
                  <div className="pt-1">
                    <a
                      href={item.attachment_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#D7E0D9] bg-white px-4 py-2 text-sm font-semibold text-[#164B70] hover:bg-[#E7EFF5]"
                    >
                      <FileDown className="h-4 w-4" aria-hidden="true" />
                      <span>{item.attachment_name || t.news.downloadPdf}</span>
                    </a>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
