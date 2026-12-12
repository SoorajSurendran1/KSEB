"use client";

import React from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight } from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import { pickLocalized } from "@/lib/i18n/dictionary";
import type { Announcement } from "@/types/cms";

export function AnnouncementBar({
  announcement,
}: {
  announcement: Announcement | null;
}) {
  const { lang, t } = useLanguage();
  if (!announcement) return null;

  const title = pickLocalized(
    announcement as unknown as Record<string, unknown>,
    "title",
    lang
  );

  return (
    <div
      role="region"
      aria-label={t.home.urgentBadge}
      className="border-b border-[var(--kseb-warning-border)] bg-[var(--kseb-warning-bg)] text-[var(--kseb-text)]"
    >
      <div className="flex w-full flex-col gap-2 px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12 xl:px-16">
        <div className="flex items-start gap-2.5 sm:items-center">
          <AlertTriangle
            className="mt-0.5 h-5 w-5 shrink-0 text-[var(--kseb-warning)] sm:mt-0"
            aria-hidden="true"
          />
          <p className="text-sm font-medium leading-snug">
            <span className="mr-2 inline-block rounded bg-[var(--kseb-highlight)] px-2 py-0.5 text-xs font-bold text-[var(--kseb-text)]">
              {t.home.urgentBadge}
            </span>
            {title}
          </p>
        </div>
        <Link
          href="/news"
          className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-[var(--kseb-primary)] hover:underline"
        >
          <span>{t.common.readMore}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
