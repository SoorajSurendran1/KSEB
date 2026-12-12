"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Building2, ExternalLink, Mail, MapPin, Phone } from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import { pickLocalized } from "@/lib/i18n/dictionary";
import { splitPhoneNumbers } from "@/lib/utils";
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
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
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
                href={`tel:${settings.phone_emergency.split("/")[0].trim()}`}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/50 bg-white/10 px-6 py-2.5 text-sm font-semibold text-white backdrop-blur-xs transition-colors hover:bg-white/20"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                <span>{t.site.emergencyLabel}: {settings.phone_emergency}</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Deep Charcoal Footer */}
      <footer className="bg-[var(--kseb-footer-bg)] text-white">
        <div className="grid w-full gap-8 px-4 py-12 sm:grid-cols-2 sm:px-8 lg:grid-cols-4 lg:px-12 xl:px-16">
          {/* Brand */}
          <div className="space-y-4">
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
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-white/50">
              {t.footer.quickLinks}
            </h3>
            <ul className="space-y-2 text-sm text-white/80">
              <li>
                <Link href="/about" className="hover:text-white">
                  {t.nav.about}
                </Link>
              </li>
              <li>
                <Link href="/offers" className="hover:text-white">
                  {t.nav.offers}
                </Link>
              </li>
              <li>
                <Link href="/team" className="hover:text-white">
                  {t.nav.team}
                </Link>
              </li>
              <li>
                <Link href="/news" className="hover:text-white">
                  {t.nav.news}
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="hover:text-white">
                  {t.nav.gallery}
                </Link>
              </li>
              <li>
                <Link href="/history" className="hover:text-white">
                  {t.nav.history}
                </Link>
              </li>
            </ul>
          </div>

          {/* Official KSEB Portals */}
          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-white/50">
              {t.footer.officialLinks}
            </h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li>
                <a
                  href={settings.official_bill_payment_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-white"
                >
                  <span>{t.home.services.billPay}</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={settings.official_consumer_portal_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-white"
                >
                  <span>{t.home.services.newConnection}</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={settings.official_complaint_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-white"
                >
                  <span>{t.home.services.complaint}</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>

          {/* Contact Summary */}
          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-white/50">
              {t.footer.contactSummary}
            </h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--kseb-sage)]" aria-hidden="true" />
                <span>{address}</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-[var(--kseb-sage)]" aria-hidden="true" />
                <div className="flex flex-wrap gap-x-2">
                  {splitPhoneNumbers(settings.phone_primary).map((num, idx) => (
                    <React.Fragment key={num}>
                      {idx > 0 && <span aria-hidden="true">/</span>}
                      <a href={`tel:${num}`} className="hover:text-[var(--kseb-sage)]">
                        {num}
                      </a>
                    </React.Fragment>
                  ))}
                </div>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-[var(--kseb-sage)]" aria-hidden="true" />
                <a href={`mailto:${settings.email}`} className="break-all hover:text-[var(--kseb-sage)]">
                  {settings.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="flex w-full flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-white/60 sm:flex-row sm:px-8 lg:px-12 xl:px-16">
            <p>
              © {new Date().getFullYear()} {officeName}. {t.footer.copyright}
            </p>
            <Link href="/admin/login" className="hover:text-white">
              {t.nav.adminPortal}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

