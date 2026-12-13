"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Building2, ExternalLink, Mail, MapPin, Phone, ShieldAlert } from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import { pickLocalized } from "@/lib/i18n/dictionary";
import { getTodayIST, splitPhoneNumbers, toTelHref } from "@/lib/utils";
import type { OfficeSettings } from "@/types/cms";

export function PublicFooter({ settings }: { settings: OfficeSettings }) {
  const { lang, t } = useLanguage();

  const officeName = pickLocalized(
    settings as unknown as Record<string, unknown>,
    "office_name",
    lang
  );
  const address = pickLocalized(
    settings as unknown as Record<string, unknown>,
    "address",
    lang
  );

  return (
    <div className="kseb-subtle-gradient pt-8">
      {/* Pre-Footer Forest-Green CTA Banner */}
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="kseb-primary-gradient relative overflow-hidden rounded-t-3xl border border-b-0 border-white/15 px-6 py-12 sm:px-12 sm:py-16">
          <div className="relative z-10 max-w-2xl space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-white/85">
              {settings.office_code} • {t.site.officialPortalBadge}
            </p>
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl leading-snug">
              {lang === "ml"
                ? "വൈദ്യുതി സേവനങ്ങൾക്കോ പദ്ധതികൾക്കോ ഞങ്ങളുമായി ബന്ധപ്പെടുക →"
                : "Need Electricity Assistance or Want to Apply for a Scheme? →"}
            </h2>
            <p className="text-sm text-white/90 sm:text-base max-w-xl">
              {pickLocalized(
                settings as unknown as Record<string, unknown>,
                "working_hours",
                lang
              )}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/contact"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--kseb-sage)] px-6 py-2.5 text-sm font-semibold text-[var(--kseb-text)] transition-colors hover:bg-white"
              >
                <span>{t.home.viewContact}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href={toTelHref(settings.phone_emergency.split("/")[0].trim())}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/50 bg-white/10 px-5 py-2.5 text-xs leading-snug font-semibold text-white backdrop-blur-xs transition-colors hover:bg-white/20 sm:px-6 sm:text-sm"
              >
                <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t.site.emergencyLabel}: {settings.phone_emergency}</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Deep Charcoal Footer */}
      <footer className="bg-[var(--kseb-footer-bg)] text-white">
        <div className="mx-auto grid w-full max-w-[1440px] grid-cols-2 gap-6 px-4 py-10 sm:gap-8 sm:px-8 sm:py-12 lg:grid-cols-4 lg:px-12 xl:px-16">
          {/* Brand */}
          <div className="col-span-2 space-y-4 sm:col-span-1">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white p-1">
                {settings.logo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={settings.logo_url}
                    alt={officeName}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <Building2 className="h-5 w-5 text-[var(--kseb-primary)]" aria-hidden="true" />
                )}
              </div>
              <span className="text-base font-bold text-white">{officeName}</span>
            </div>
            <p className="text-xs leading-relaxed text-white/70">
              {pickLocalized(
                settings as unknown as Record<string, unknown>,
                "tagline",
                lang
              )}
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-white/50">
              {t.footer.quickLinks}
            </h3>
            <ul className="space-y-0.5 text-sm text-white/80 xl:space-y-1">
              <li>
                <Link href="/about" className="flex min-h-[44px] items-center hover:text-white xl:min-h-[36px]">
                  {t.nav.about}
                </Link>
              </li>
              <li>
                <Link href="/offers" className="flex min-h-[44px] items-center hover:text-white xl:min-h-[36px]">
                  {t.nav.offers}
                </Link>
              </li>
              <li>
                <Link href="/team" className="flex min-h-[44px] items-center hover:text-white xl:min-h-[36px]">
                  {t.nav.team}
                </Link>
              </li>
              <li>
                <Link href="/news" className="flex min-h-[44px] items-center hover:text-white xl:min-h-[36px]">
                  {t.nav.news}
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="flex min-h-[44px] items-center hover:text-white xl:min-h-[36px]">
                  {t.nav.gallery}
                </Link>
              </li>
              <li>
                <Link href="/history" className="flex min-h-[44px] items-center hover:text-white xl:min-h-[36px]">
                  {t.nav.history}
                </Link>
              </li>
            </ul>
          </div>

          {/* Official KSEB Portals */}
          <div>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-white/50">
              {t.footer.officialLinks}
            </h3>
            <ul className="space-y-0.5 text-sm text-white/80 xl:space-y-1">
              <li>
                <a
                  href={settings.official_bill_payment_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 hover:text-white xl:min-h-[36px]"
                >
                  <span>{t.home.services.billPay}</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={settings.official_consumer_portal_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 hover:text-white xl:min-h-[36px]"
                >
                  <span>{t.home.services.newConnection}</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={settings.official_complaint_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 hover:text-white xl:min-h-[36px]"
                >
                  <span>{t.home.services.complaint}</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>

          {/* Contact Summary */}
          <div className="col-span-2 sm:col-span-1">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-white/50">
              {t.footer.contactSummary}
            </h3>
            <ul className="space-y-1.5 text-sm text-white/80">
              <li className="flex items-start gap-2 py-1">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--kseb-sage)]" aria-hidden="true" />
                <span>{address}</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-[var(--kseb-sage)]" aria-hidden="true" />
                <div className="flex flex-wrap items-center gap-x-2">
                  {splitPhoneNumbers(settings.phone_primary).map((num, idx) => (
                    <React.Fragment key={num}>
                      {idx > 0 && <span aria-hidden="true">/</span>}
                      <a href={toTelHref(num)} className="inline-flex min-h-[44px] items-center hover:text-[var(--kseb-sage)] xl:min-h-0">
                        {num}
                      </a>
                    </React.Fragment>
                  ))}
                </div>
              </li>
              <li className="flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 shrink-0 text-[#E8B84A]" aria-hidden="true" />
                <a
                  href={toTelHref(settings.phone_emergency.split("/")[0].trim())}
                  className="inline-flex min-h-[44px] items-center font-semibold text-[#E8B84A] hover:underline xl:min-h-0"
                >
                  {t.site.emergencyLabel}: {settings.phone_emergency}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-[var(--kseb-sage)]" aria-hidden="true" />
                <a href={`mailto:${settings.email}`} className="inline-flex min-h-[44px] items-center break-all hover:text-[var(--kseb-sage)] xl:min-h-0">
                  {settings.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center justify-between gap-2 px-4 pt-4 pb-6 text-xs text-white/60 sm:flex-row sm:px-8 sm:py-4 lg:px-12 xl:px-16">
            <p className="text-center sm:text-left">
              © {getTodayIST().slice(0, 4)} {officeName}. {t.footer.copyright}
            </p>
            <Link
              href="/admin/login"
              className="inline-flex min-h-[44px] items-center px-2 hover:text-white xl:min-h-[36px]"
            >
              {t.nav.adminPortal}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

