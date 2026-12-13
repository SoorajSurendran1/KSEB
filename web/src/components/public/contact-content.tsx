"use client";

import React from "react";
import {
  Clock,
  ExternalLink,
  HelpCircle,
  Mail,
  MapPin,
  Phone,
  ShieldAlert,
} from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import { pickLocalized } from "@/lib/i18n/dictionary";
import { splitPhoneNumbers, toTelHref } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { FaqItem, OfficeSettings } from "@/types/cms";

function getDirectionsUrl(embedUrl?: string | null): string {
  const fallback =
    "https://www.openstreetmap.org/?mlat=9.265&mlon=76.813#map=15/9.265/76.813";
  if (!embedUrl) return fallback;
  try {
    const parsed = new URL(embedUrl);
    const bbox = parsed.searchParams.get("bbox");
    if (!bbox) return fallback;
    const nums = bbox.split(",").map(Number);
    if (nums.length === 4 && nums.every((n) => Number.isFinite(n))) {
      const midLon = ((nums[0] + nums[2]) / 2).toFixed(5);
      const midLat = ((nums[1] + nums[3]) / 2).toFixed(5);
      return `https://www.openstreetmap.org/?mlat=${midLat}&mlon=${midLon}#map=15/${midLat}/${midLon}`;
    }
  } catch {
    // Use default office map link if embed URL is malformed
  }
  return fallback;
}

export function ContactContent({
  settings,
  faqs,
}: {
  settings: OfficeSettings;
  faqs: FaqItem[];
}) {
  const { lang, t } = useLanguage();

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Contact Details */}
        <Card className="rounded-2xl border-[#D7E0D9] shadow-xs lg:col-span-6">
          <CardHeader>
            <CardTitle>{t.contact.title}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5 text-base">
            <div className="flex items-start gap-3">
              <MapPin className="mt-1 h-5 w-5 shrink-0 text-[#176B45]" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#526259]">
                  {t.contact.address}
                </p>
                <p className="mt-0.5 font-medium text-[#17231D]">
                  {pickLocalized(
                    settings as unknown as Record<string, unknown>,
                    "address",
                    lang
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="mt-1 h-5 w-5 shrink-0 text-[#176B45]" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#526259]">
                  {t.contact.workingHours}
                </p>
                <p className="mt-0.5 font-medium text-[#17231D]">
                  {pickLocalized(
                    settings as unknown as Record<string, unknown>,
                    "working_hours",
                    lang
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="mt-1 h-5 w-5 shrink-0 text-[#176B45]" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#526259]">
                  {t.contact.phone}
                </p>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-2">
                  {splitPhoneNumbers(settings.phone_primary).map((num, idx) => (
                    <React.Fragment key={num}>
                      {idx > 0 && <span aria-hidden="true">/</span>}
                      <a
                        href={toTelHref(num)}
                        className="inline-flex min-h-[44px] items-center font-semibold text-[#164B70] hover:underline xl:min-h-0"
                      >
                        {num}
                      </a>
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-lg bg-[#FDF5DE] p-3.5 border border-[#E8B84A]">
              <ShieldAlert className="mt-1 h-5 w-5 shrink-0 text-[#B54708]" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#805B07]">
                  {t.contact.emergency}
                </p>
                <p className="mt-0.5 text-lg font-bold text-[#17231D]">
                  {settings.phone_emergency}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="mt-1 h-5 w-5 shrink-0 text-[#176B45]" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#526259]">
                  {t.contact.email}
                </p>
                <a
                  href={`mailto:${settings.email}`}
                  className="mt-0.5 inline-flex min-h-[44px] items-center font-medium text-[#164B70] hover:underline break-all xl:min-h-0"
                >
                  {settings.email}
                </a>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Official Consumer Services & Map */}
        <div className="space-y-6 lg:col-span-6">
          <Card className="rounded-2xl border-[#C0D5E4] bg-white shadow-xs">
            <CardHeader>
              <CardTitle className="text-[#164B70]">
                {t.contact.officialServicesTitle}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-[#526259]">
                {t.contact.officialServicesNote}
              </p>
              <div className="flex flex-col gap-2.5">
                <a
                  href={settings.official_bill_payment_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[44px] items-center justify-between rounded-full border border-[#D7E0D9] bg-[#F7F9F7] px-5 py-2.5 text-sm font-semibold text-[#176B45] transition-colors hover:border-[#176B45]/40 hover:bg-[#E6F2EC]"
                >
                  <span>{t.home.services.billPay}</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href={settings.official_consumer_portal_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[44px] items-center justify-between rounded-full border border-[#D7E0D9] bg-[#F7F9F7] px-5 py-2.5 text-sm font-semibold text-[#164B70] transition-colors hover:border-[#164B70]/40 hover:bg-[#E7EFF5]"
                >
                  <span>{t.home.services.newConnection}</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href={settings.official_complaint_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[44px] items-center justify-between rounded-full border border-[#D7E0D9] bg-[#F7F9F7] px-5 py-2.5 text-sm font-semibold text-[#B54708] transition-colors hover:border-[#E8B84A] hover:bg-[#FDF5DE]"
                >
                  <span>{t.home.services.complaint}</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </CardContent>
          </Card>

          {settings.map_embed_url && (
            <Card className="overflow-hidden rounded-2xl border-[#D7E0D9] shadow-xs">
              <CardHeader className="flex flex-col items-start gap-2.5 pb-3 min-[380px]:flex-row min-[380px]:items-center min-[380px]:justify-between">
                <CardTitle className="text-base">{t.contact.mapTitle}</CardTitle>
                <a
                  href={getDirectionsUrl(settings.map_embed_url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#E6F2EC] px-3.5 py-1.5 text-xs font-semibold text-[#176B45] transition-colors hover:bg-[#176B45] hover:text-white xl:min-h-[40px]"
                >
                  <span>{lang === "ml" ? "മാപ്പിൽ തുറക്കുക" : "Open Directions"}</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </CardHeader>
              <CardContent className="p-0">
                <iframe
                  title={t.contact.mapTitle}
                  src={settings.map_embed_url}
                  sandbox="allow-scripts allow-same-origin"
                  className="h-64 w-full border-0"
                  loading="lazy"
                />
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* FAQs */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-xl font-bold text-[#17231D] sm:text-2xl">
          <HelpCircle className="h-5 w-5 text-[#176B45]" aria-hidden="true" />
          <span>{t.contact.faqTitle}</span>
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {faqs.map((faq) => (
            <Card key={faq.id}>
              <CardContent className="space-y-2 p-5">
                <h3 className="text-base font-bold text-[#17231D]">
                  {pickLocalized(
                    faq as unknown as Record<string, unknown>,
                    "question",
                    lang
                  )}
                </h3>
                <p className="text-sm text-[#526259] leading-relaxed">
                  {pickLocalized(
                    faq as unknown as Record<string, unknown>,
                    "answer",
                    lang
                  )}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
