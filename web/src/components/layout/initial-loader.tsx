"use client";

import React, { useEffect, useState } from "react";
import { Building2 } from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import { pickLocalized } from "@/lib/i18n/dictionary";
import type { OfficeSettings } from "@/types/cms";

const LOADER_SEEN_KEY = "kseb_initial_loader_seen";

export function InitialLoader({ settings }: { settings: OfficeSettings }) {
  const { lang, t } = useLanguage();
  const [visible, setVisible] = useState(false);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(LOADER_SEEN_KEY) === "1") {
        return;
      }
      sessionStorage.setItem(LOADER_SEEN_KEY, "1");
    } catch {
      // Ignore storage errors in restricted browsing modes
    }

    setVisible(true);
    const fadeTimer = window.setTimeout(() => setFading(true), 450);
    const hideTimer = window.setTimeout(() => setVisible(false), 720);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  const officeName = pickLocalized(
    settings as unknown as Record<string, unknown>,
    "office_name",
    lang
  );
  const logoSrc =
    settings.logo_url || process.env.NEXT_PUBLIC_OFFICIAL_LOGO_URL || null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={t.common.loading}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[var(--kseb-bg)] px-6 text-center transition-opacity duration-300 ${
        fading ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <div className="flex flex-col items-center gap-5 max-w-md">
        <div className="flex h-24 w-24 items-center justify-center rounded-2xl border border-[var(--kseb-border)] bg-[var(--kseb-surface)] p-3 shadow-sm">
          {logoSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logoSrc}
              alt={officeName}
              className="h-full w-full object-contain"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center rounded-xl bg-[var(--kseb-primary)] text-white">
              <Building2 className="h-11 w-11" aria-hidden="true" />
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--kseb-secondary)]">
            {settings.office_code} • {t.site.officialPortalBadge}
          </p>
          <h2 className="text-lg font-bold text-[var(--kseb-text)] sm:text-xl">
            {officeName}
          </h2>
        </div>

        <div
          className="h-1.5 w-44 overflow-hidden rounded-full bg-[var(--kseb-border)]"
          aria-hidden="true"
        >
          <div className="h-full w-1/2 animate-pulse rounded-full bg-[var(--kseb-primary)]" />
        </div>

        <span className="sr-only">{t.common.loading}</span>
      </div>
    </div>
  );
}
