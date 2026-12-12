"use client";

import React, { useMemo, useState } from "react";
import { Calendar, CheckCircle2, FileDown, Info } from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import { pickLocalized } from "@/lib/i18n/dictionary";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Offer, OfferLifecycle } from "@/types/cms";

type FilterOption = "active" | "upcoming" | "archived" | "all";

function computeLifecycle(offer: Offer): OfferLifecycle {
  const today = new Date().toISOString().slice(0, 10);
  if (offer.status === "archived" || offer.expiry_date < today) return "expired";
  if (offer.start_date > today) return "upcoming";
  return "active";
}

export function OffersBrowser({ offers }: { offers: Offer[] }) {
  const { lang, t } = useLanguage();
  const [filter, setFilter] = useState<FilterOption>("active");

  const filtered = useMemo(() => {
    return offers.filter((offer) => {
      const life = computeLifecycle(offer);
      if (filter === "all") return true;
      if (filter === "archived") return life === "expired";
      return life === filter;
    });
  }, [offers, filter]);

  const filterTabs: { key: FilterOption; label: string }[] = [
    { key: "active", label: t.offers.filterActive },
    { key: "upcoming", label: t.offers.filterUpcoming },
    { key: "archived", label: t.offers.filterArchived },
    { key: "all", label: t.offers.filterAll },
  ];

  return (
    <div className="space-y-6">
      {/* Filter Buttons */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label={t.offers.title}>
        {filterTabs.map((tab) => (
          <Button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={filter === tab.key}
            variant={filter === tab.key ? "default" : "outline"}
            onClick={() => setFilter(tab.key)}
          >
            {tab.label}
          </Button>
        ))}
      </div>

      {/* Offer Cards */}
      {filtered.length === 0 ? (
        <Card>
          <CardContent className="flex items-center gap-3 p-8 text-[#526259]">
            <Info className="h-5 w-5 shrink-0" aria-hidden="true" />
            <p>{t.offers.empty}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {filtered.map((offer) => {
            const life = computeLifecycle(offer);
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

            return (
              <Card key={offer.id} className="flex flex-col justify-between">
                <CardHeader>
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <Badge variant={badgeVariant}>{statusText}</Badge>
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#526259]">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      {formatDate(offer.start_date, lang)} — {formatDate(offer.expiry_date, lang)}
                    </span>
                  </div>
                  <CardTitle className="text-xl">
                    {pickLocalized(
                      offer as unknown as Record<string, unknown>,
                      "title",
                      lang
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-sm sm:text-base">
                  <p className="text-[#17231D]">
                    {pickLocalized(
                      offer as unknown as Record<string, unknown>,
                      "description",
                      lang
                    )}
                  </p>

                  <div className="rounded-lg bg-[#F7F9F7] p-4 space-y-2 border border-[#EEF2EE]">
                    <h4 className="flex items-center gap-1.5 font-semibold text-[#176B45]">
                      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{t.offers.eligibility}</span>
                    </h4>
                    <p className="text-sm text-[#526259]">
                      {pickLocalized(
                        offer as unknown as Record<string, unknown>,
                        "eligibility",
                        lang
                      )}
                    </p>
                  </div>

                  <div className="rounded-lg bg-[#F7F9F7] p-4 space-y-2 border border-[#EEF2EE]">
                    <h4 className="font-semibold text-[#164B70]">
                      {t.offers.procedure}
                    </h4>
                    <p className="text-sm text-[#526259]">
                      {pickLocalized(
                        offer as unknown as Record<string, unknown>,
                        "procedure",
                        lang
                      )}
                    </p>
                  </div>

                  {offer.document_url && (
                    <a
                      href={offer.document_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#D7E0D9] bg-white px-4 py-2 text-sm font-semibold text-[#164B70] hover:bg-[#E7EFF5]"
                    >
                      <FileDown className="h-4 w-4" aria-hidden="true" />
                      <span>{offer.document_name || t.offers.downloadDoc}</span>
                    </a>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
