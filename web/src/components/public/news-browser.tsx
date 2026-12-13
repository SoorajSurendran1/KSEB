"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  BellRing,
  Building2,
  Calendar,
  ExternalLink,
  FileDown,
  FileText,
  Globe,
  Info,
  Megaphone,
  PhoneCall,
  Search,
  ShieldCheck,
  ZapOff,
} from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import { pickLocalized } from "@/lib/i18n/dictionary";
import { formatDate, isSafeAssetUrl } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type {
  Announcement,
  AnnouncementCategory,
  AnnouncementSource,
} from "@/types/cms";

const CATEGORIES: AnnouncementCategory[] = [
  "notice",
  "power_outage",
  "circular",
  "office_update",
  "safety",
];

function getCategoryIcon(category: AnnouncementCategory) {
  switch (category) {
    case "power_outage":
      return ZapOff;
    case "circular":
      return FileText;
    case "office_update":
      return Building2;
    case "safety":
      return ShieldCheck;
    default:
      return Megaphone;
  }
}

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
  const [sourceFilter, setSourceFilter] = useState<AnnouncementSource | "all">("all");

  const sourceCounts = useMemo(() => {
    let custom = 0;
    let official = 0;
    for (const item of announcements) {
      if (item.source_type === "kseb_official") official += 1;
      else custom += 1;
    }
    return { all: announcements.length, custom, official };
  }, [announcements]);

  const categoryCounts = useMemo(() => {
    const counts: Record<AnnouncementCategory | "all", number> = {
      all: 0,
      notice: 0,
      power_outage: 0,
      circular: 0,
      office_update: 0,
      safety: 0,
    };
    for (const item of announcements) {
      const itemSource = item.source_type ?? "section_custom";
      if (sourceFilter !== "all" && itemSource !== sourceFilter) continue;
      counts.all += 1;
      counts[item.category] += 1;
    }
    return counts;
  }, [announcements, sourceFilter]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return announcements.filter((item) => {
      const itemSource = item.source_type ?? "section_custom";
      if (sourceFilter !== "all" && itemSource !== sourceFilter) return false;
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
  }, [announcements, search, category, sourceFilter]);

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Official KSEB Live Notice & Outage Portals Strip */}
      <div className="kseb-secondary-gradient relative overflow-hidden rounded-2xl border border-white/15 p-5 text-white shadow-xs sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#E8B84A]">
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              <span>KSEB Live Connect</span>
            </span>
            <h2 className="text-lg font-bold tracking-tight text-white sm:text-xl">
              {t.news.officialChannelsTitle}
            </h2>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <a
              href="https://pse.kseb.in/Outages/webreport"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-xs font-semibold text-white ring-1 ring-white/25 backdrop-blur-xs transition-colors hover:bg-white/25 sm:text-sm xl:min-h-[40px]"
            >
              <ZapOff className="h-4 w-4 text-[#E8B84A]" aria-hidden="true" />
              <span>
                {lang === "ml" ? "KSEB തത്സമയ പവർ കട്ട് റിപ്പോർട്ട്" : "Live Outage Report"}
              </span>
              <ExternalLink className="h-3.5 w-3.5 text-white/75" aria-hidden="true" />
            </a>

            <a
              href="https://wss.kseb.in/selfservices/registermobile"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-xs font-semibold text-white ring-1 ring-white/25 backdrop-blur-xs transition-colors hover:bg-white/25 sm:text-sm xl:min-h-[40px]"
            >
              <BellRing className="h-4 w-4 text-[#97DCB8]" aria-hidden="true" />
              <span>
                {lang === "ml" ? "SMS അലർട്ട് രജിസ്ട്രേഷൻ" : "SMS Outage Alerts"}
              </span>
              <ExternalLink className="h-3.5 w-3.5 text-white/75" aria-hidden="true" />
            </a>

            <a
              href="https://kseb.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#DCE6D3] px-4 py-2 text-xs font-semibold text-[#17231D] transition-colors hover:bg-white sm:text-sm xl:min-h-[40px]"
            >
              <FileText className="h-4 w-4 text-[#176B45]" aria-hidden="true" />
              <span>kseb.in</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <a
              href="tel:1912"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#E8B84A] px-4 py-2 text-xs font-bold text-[#17231D] transition-colors hover:bg-[#F1CA6C] sm:text-sm xl:min-h-[40px]"
            >
              <PhoneCall className="h-4 w-4" aria-hidden="true" />
              <span>1912</span>
            </a>
          </div>
        </div>
      </div>

      {/* Unified Source + Search + Category Filter Bar */}
      <div className="space-y-4 rounded-2xl border border-[#D7E0D9] bg-white p-4 shadow-xs sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Source Switcher */}
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label={t.news.allSources}
          >
            {[
              { key: "all" as const, label: t.news.allSources, count: sourceCounts.all },
              {
                key: "section_custom" as const,
                label: t.news.sourceCustom,
                count: sourceCounts.custom,
              },
              {
                key: "kseb_official" as const,
                label: t.news.sourceOfficial,
                count: sourceCounts.official,
              },
            ].map((tab) => {
              const selected = sourceFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setSourceFilter(tab.key)}
                  className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold transition-all cursor-pointer xl:min-h-[40px] ${
                    selected
                      ? "bg-[#17231D] text-white shadow-xs"
                      : "bg-[#F7F9F7] text-[#526259] hover:bg-[#DCE6D3] hover:text-[#17231D]"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-xs font-bold ${
                      selected
                        ? "bg-white/20 text-white"
                        : "bg-[#E6ECE8] text-[#17231D]"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search Box */}
          <div className="relative w-full lg:max-w-xs">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64736A]"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.news.searchPlaceholder}
              aria-label={t.news.searchPlaceholder}
              className="rounded-full pl-11"
            />
          </div>
        </div>

        {/* Category Filter Pills with Live Counts */}
        <div className="kseb-no-scrollbar flex flex-nowrap gap-2 overflow-x-auto border-t border-[#EEF2EE] pt-3.5 sm:flex-wrap sm:overflow-visible">
          <button
            type="button"
            onClick={() => setCategory("all")}
            className={`inline-flex shrink-0 min-h-[44px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer sm:text-sm xl:min-h-[38px] ${
              category === "all"
                ? "bg-[#176B45] text-white shadow-xs"
                : "bg-[#F7F9F7] text-[#526259] hover:bg-[#DCE6D3] hover:text-[#17231D]"
            }`}
          >
            <span>{t.news.allCategories}</span>
            <span
              className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold ${
                category === "all"
                  ? "bg-white/20 text-white"
                  : "bg-[#E6ECE8] text-[#17231D]"
              }`}
            >
              {categoryCounts.all}
            </span>
          </button>

          {CATEGORIES.map((cat) => {
            const selected = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`inline-flex shrink-0 min-h-[44px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer sm:text-sm xl:min-h-[38px] ${
                  selected
                    ? "bg-[#176B45] text-white shadow-xs"
                    : "bg-[#F7F9F7] text-[#526259] hover:bg-[#DCE6D3] hover:text-[#17231D]"
                }`}
              >
                <span>{t.news.categories[cat]}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold ${
                    selected
                      ? "bg-white/20 text-white"
                      : "bg-[#E6ECE8] text-[#17231D]"
                  }`}
                >
                  {categoryCounts[cat]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Announcements 2-Column Card Grid */}
      {filtered.length === 0 ? (
        <Card className="rounded-2xl border-[#D7E0D9]">
          <CardContent className="flex flex-wrap items-center justify-between gap-4 p-8 text-[#526259]">
            <div className="flex items-center gap-3">
              <Info className="h-5 w-5 shrink-0" aria-hidden="true" />
              <p>{t.news.empty}</p>
            </div>
            {(search || category !== "all" || sourceFilter !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCategory("all");
                  setSourceFilter("all");
                }}
                className="inline-flex min-h-[40px] items-center rounded-full bg-[#DCE6D3] px-4 py-1.5 text-xs font-semibold text-[#17231D] hover:bg-[#C8D7BC] cursor-pointer"
              >
                {lang === "ml" ? "ഫിൽട്ടറുകൾ മാറ്റുക" : "Reset Filters"}
              </button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div
          className={
            filtered.length === 1
              ? "grid max-w-3xl gap-6"
              : "grid gap-6 md:grid-cols-2"
          }
        >
          {filtered.map((item) => {
            const CatIcon = getCategoryIcon(item.category);
            const isOfficial = item.source_type === "kseb_official";
            const accentClass = item.is_urgent
              ? "bg-[#B42318]"
              : isOfficial
              ? "bg-[#164B70]"
              : "bg-[#176B45]";
            const iconBoxClass = item.is_urgent
              ? "bg-[#FEF3F2] text-[#B42318] ring-1 ring-[#FECDCA]"
              : isOfficial
              ? "bg-[#E7EFF5] text-[#164B70] ring-1 ring-[#C0D5E4]"
              : "bg-[#E6F2EC] text-[#176B45] ring-1 ring-[#BFE0CE]";
            const hasValidExternalUrl =
              item.external_url && /^https?:\/\//i.test(item.external_url);
            const hasSafeAttachment = isSafeAssetUrl(item.attachment_url);

            return (
              <Card
                key={item.id}
                className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                  item.is_urgent
                    ? "border-[#FECDCA] bg-[#FFFDFC] hover:border-[#B42318]/50"
                    : "border-[#D7E0D9] bg-white hover:border-[#176B45]/45"
                }`}
              >
                {/* Top Status / Source Accent Bar */}
                <div className={`h-1.5 w-full ${accentClass}`} aria-hidden="true" />

                <div>
                  <CardHeader className="pb-3">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${iconBoxClass}`}
                        >
                          <CatIcon className="h-4.5 w-4.5" aria-hidden="true" />
                        </span>

                        <Badge
                          variant={item.is_urgent ? "destructive" : "secondary"}
                          className="rounded-full px-2.5 py-0.5"
                        >
                          {item.is_urgent && (
                            <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                          )}
                          <span>{t.news.categories[item.category]}</span>
                        </Badge>

                        <Badge
                          variant={isOfficial ? "default" : "muted"}
                          className="rounded-full px-2.5 py-0.5"
                        >
                          <span>
                            {isOfficial ? t.news.sourceOfficial : t.news.sourceCustom}
                          </span>
                        </Badge>
                      </div>

                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F9F7] px-3 py-1 text-xs font-medium text-[#526259] ring-1 ring-[#EEF2EE]">
                        <Calendar className="h-3.5 w-3.5 text-[#176B45]" aria-hidden="true" />
                        <span>{formatDate(item.published_at, lang)}</span>
                      </span>
                    </div>

                    <CardTitle className="text-lg font-bold tracking-tight text-[#17231D] transition-colors group-hover:text-[#176B45] sm:text-xl">
                      {pickLocalized(
                        item as unknown as Record<string, unknown>,
                        "title",
                        lang
                      )}
                    </CardTitle>
                  </CardHeader>

                  <CardContent className="space-y-3 text-sm sm:text-base">
                    <div
                      className={`rounded-xl border p-3.5 text-sm leading-relaxed ${
                        item.is_urgent
                          ? "border-[#FECDCA] bg-[#FEF3F2]/75 text-[#7A271A]"
                          : "border-[#EEF2EE] bg-[#F7F9F7] text-[#17231D]"
                      }`}
                    >
                      {pickLocalized(
                        item as unknown as Record<string, unknown>,
                        "summary",
                        lang
                      )}
                    </div>

                    <p className="text-sm leading-relaxed text-[#526259] whitespace-pre-line">
                      {pickLocalized(
                        item as unknown as Record<string, unknown>,
                        "body",
                        lang
                      )}
                    </p>
                  </CardContent>
                </div>

                {(hasValidExternalUrl || hasSafeAttachment) && (
                  <div className="flex flex-wrap items-center gap-2.5 px-6 pb-6 pt-2">
                    {hasValidExternalUrl && (
                      <a
                        href={item.external_url!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#176B45] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#125637] sm:text-sm xl:min-h-[40px]"
                      >
                        <span>{t.news.openPortal}</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      </a>
                    )}
                    {hasSafeAttachment && (
                      <a
                        href={item.attachment_url!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#D7E0D9] bg-[#F7F9F7] px-4 py-2 text-xs font-semibold text-[#164B70] transition-colors hover:border-[#164B70]/40 hover:bg-[#E7EFF5] sm:text-sm xl:min-h-[40px]"
                      >
                        <FileDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{item.attachment_name || t.news.downloadPdf}</span>
                      </a>
                    )}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
