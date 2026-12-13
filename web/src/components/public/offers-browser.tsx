"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  FileDown,
  Info,
} from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import { pickLocalized } from "@/lib/i18n/dictionary";
import { getOfferIcon } from "@/lib/offer-icons";
import { formatDate, getTodayIST, isSafeAssetUrl } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Offer, OfferLifecycle } from "@/types/cms";

type FilterOption = "all" | "active" | "upcoming" | "archived";

const LIFECYCLE_ORDER: Record<OfferLifecycle, number> = {
  active: 0,
  upcoming: 1,
  expired: 2,
};

function computeLifecycle(offer: Offer): OfferLifecycle {
  const today = getTodayIST();
  if (offer.status === "archived" || offer.expiry_date < today) return "expired";
  if (offer.start_date > today) return "upcoming";
  return "active";
}

export function OffersBrowser({ offers }: { offers: Offer[] }) {
  const { lang, t } = useLanguage();
  const [filter, setFilter] = useState<FilterOption>("all");

  const counts = useMemo(() => {
    const result = { all: offers.length, active: 0, upcoming: 0, archived: 0 };
    for (const offer of offers) {
      const life = computeLifecycle(offer);
      if (life === "active") result.active += 1;
      else if (life === "upcoming") result.upcoming += 1;
      else result.archived += 1;
    }
    return result;
  }, [offers]);

  const filtered = useMemo(() => {
    return offers
      .filter((offer) => {
        const life = computeLifecycle(offer);
        if (filter === "all") return true;
        if (filter === "archived") return life === "expired";
        return life === filter;
      })
      .sort(
        (a, b) =>
          LIFECYCLE_ORDER[computeLifecycle(a)] - LIFECYCLE_ORDER[computeLifecycle(b)]
      );
  }, [offers, filter]);

  const filterTabs: { key: FilterOption; label: string; count: number }[] = [
    { key: "all", label: t.offers.filterAll, count: counts.all },
    { key: "active", label: t.offers.filterActive, count: counts.active },
    { key: "upcoming", label: t.offers.filterUpcoming, count: counts.upcoming },
    { key: "archived", label: t.offers.filterArchived, count: counts.archived },
  ];

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Filter Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#D7E0D9] bg-white p-3.5 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-4">
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label={t.offers.title}
        >
          {filterTabs.map((tab) => {
            const selected = filter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                aria-pressed={selected}
                onClick={() => setFilter(tab.key)}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold transition-all cursor-pointer xl:min-h-[40px] ${
                  selected
                    ? "bg-[#176B45] text-white shadow-xs"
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

        <Link
          href="/contact"
          className="inline-flex min-h-[44px] items-center gap-1.5 self-start px-2 text-xs font-semibold text-[#176B45] hover:underline sm:self-center sm:text-sm xl:min-h-0"
        >
          <span>{t.home.viewContact}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      {/* Offer Cards */}
      {filtered.length === 0 ? (
        <Card className="rounded-2xl border-[#D7E0D9]">
          <CardContent className="flex flex-wrap items-center justify-between gap-4 p-8 text-[#526259]">
            <div className="flex items-center gap-3">
              <Info className="h-5 w-5 shrink-0" aria-hidden="true" />
              <p>{t.offers.empty}</p>
            </div>
            {filter !== "all" && (
              <button
                type="button"
                onClick={() => setFilter("all")}
                className="inline-flex min-h-[40px] items-center rounded-full bg-[#DCE6D3] px-4 py-1.5 text-xs font-semibold text-[#17231D] hover:bg-[#C8D7BC] cursor-pointer"
              >
                {lang === "ml" ? "എല്ലാം കാണുക" : "Show All Schemes"}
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
          {filtered.map((offer) => {
            const life = computeLifecycle(offer);
            const OfferIcon = getOfferIcon(offer);
            const badgeVariant =
              life === "active"
                ? "default"
                : life === "upcoming"
                ? "secondary"
                : "muted";
            const statusText =
              life === "active"
                ? t.offers.statusActive
                : life === "upcoming"
                ? t.offers.statusUpcoming
                : t.offers.statusExpired;
            const accentStripClass =
              life === "active"
                ? "bg-[#176B45]"
                : life === "upcoming"
                ? "bg-[#164B70]"
                : "bg-[#D7E0D9]";
            const iconBoxClass =
              life === "active"
                ? "bg-[#E6F2EC] text-[#176B45] ring-1 ring-[#BFE0CE]"
                : life === "upcoming"
                ? "bg-[#E7EFF5] text-[#164B70] ring-1 ring-[#C0D5E4]"
                : "bg-[#EEF2EE] text-[#526259] ring-1 ring-[#D7E0D9]";

            return (
              <Card
                key={offer.id}
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border-[#D7E0D9] bg-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#176B45]/45 hover:shadow-md"
              >
                {/* Top Status Accent Strip */}
                <div className={`h-1.5 w-full ${accentStripClass}`} aria-hidden="true" />

                <div>
                  <CardHeader className="pb-4">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconBoxClass}`}
                        >
                          <OfferIcon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <Badge variant={badgeVariant} className="rounded-full px-3 py-1">
                          {statusText}
                        </Badge>
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F9F7] px-3 py-1 text-xs font-medium text-[#526259] ring-1 ring-[#EEF2EE]">
                        <Calendar className="h-3.5 w-3.5 text-[#176B45]" aria-hidden="true" />
                        <span>
                          {formatDate(offer.start_date, lang)} —{" "}
                          {formatDate(offer.expiry_date, lang)}
                        </span>
                      </span>
                    </div>

                    <CardTitle className="text-xl font-bold tracking-tight text-[#17231D] group-hover:text-[#176B45] transition-colors">
                      {pickLocalized(
                        offer as unknown as Record<string, unknown>,
                        "title",
                        lang
                      )}
                    </CardTitle>
                  </CardHeader>

                  <CardContent className="space-y-4 text-sm sm:text-base">
                    <p className="leading-relaxed text-[#526259]">
                      {pickLocalized(
                        offer as unknown as Record<string, unknown>,
                        "description",
                        lang
                      )}
                    </p>

                    <div className="grid gap-3">
                      <div className="rounded-xl border border-[#DCE8DF] bg-[#F4F8F5] p-4 space-y-1.5">
                        <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#176B45]">
                          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>{t.offers.eligibility}</span>
                        </h4>
                        <p className="text-sm leading-relaxed text-[#17231D]">
                          {pickLocalized(
                            offer as unknown as Record<string, unknown>,
                            "eligibility",
                            lang
                          )}
                        </p>
                      </div>

                      <div className="rounded-xl border border-[#D6E4EE] bg-[#F3F7FA] p-4 space-y-1.5">
                        <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#164B70]">
                          <ClipboardList className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>{t.offers.procedure}</span>
                        </h4>
                        <p className="text-sm leading-relaxed text-[#17231D]">
                          {pickLocalized(
                            offer as unknown as Record<string, unknown>,
                            "procedure",
                            lang
                          )}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </div>

                {(isSafeAssetUrl(offer.document_url) ||
                  (offer.external_url && /^https?:\/\//i.test(offer.external_url))) && (
                  <div className="flex flex-wrap items-center gap-2.5 px-6 pb-6 pt-1">
                    {offer.external_url && /^https?:\/\//i.test(offer.external_url) && (
                      <a
                        href={offer.external_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#176B45] px-5 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#125637]"
                      >
                        <span>{t.offers.visitOfficialPortal}</span>
                        <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                      </a>
                    )}
                    {isSafeAssetUrl(offer.document_url) && (
                      <a
                        href={offer.document_url!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#D7E0D9] bg-[#F7F9F7] px-5 py-2 text-sm font-semibold text-[#164B70] transition-colors hover:border-[#164B70]/40 hover:bg-[#E7EFF5]"
                      >
                        <FileDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{offer.document_name || t.offers.downloadDoc}</span>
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
