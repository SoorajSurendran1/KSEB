"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import type { Language } from "@/types/cms";

export function PageBanner({
  title,
  subtitle,
}: {
  title: { ml: string; en: string } | string;
  subtitle?: { ml: string; en: string } | string;
}) {
  const { lang, t } = useLanguage();

  const resolveText = (val?: { ml: string; en: string } | string) => {
    if (!val) return "";
    if (typeof val === "string") return val;
    return val[lang as Language] || val.en || val.ml;
  };

  const titleText = resolveText(title);

  return (
    <section className="kseb-primary-gradient relative w-full overflow-hidden pt-20 text-white sm:pt-28 lg:pt-32">
      {/* Subtle Ambient Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(232,184,74,0.18) 0%, rgba(232,184,74,0) 70%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 left-1/4 h-72 w-72 rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(151,220,184,0.16) 0%, rgba(151,220,184,0) 70%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1440px] px-4 pb-6 sm:px-8 sm:pb-8 lg:px-12 lg:pb-10 xl:px-16">
        <div className="max-w-4xl space-y-3">
          {/* Breadcrumb + Section Pill */}
          <nav
            aria-label="Breadcrumb"
            className="inline-flex flex-wrap items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-white/90 backdrop-blur-xs"
          >
            <Link
              href="/"
              className="-my-2 inline-flex min-h-[44px] items-center gap-1.5 py-2 text-white/80 transition-colors hover:text-white xl:my-0 xl:min-h-0 xl:py-0"
            >
              <Home className="h-3.5 w-3.5 text-[#E8B84A]" aria-hidden="true" />
              <span>{t.nav.home}</span>
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-white/50" aria-hidden="true" />
            <span className="font-semibold text-white">{titleText}</span>
          </nav>

          <h1 className="text-3xl font-extrabold tracking-[-0.03em] leading-[1.12] text-white sm:text-4xl lg:text-5xl">
            {titleText}
          </h1>
          {subtitle && (
            <p className="max-w-3xl text-sm leading-relaxed text-white/85 sm:text-base">
              {resolveText(subtitle)}
            </p>
          )}
        </div>
      </div>

      {/* Signature S-Curve Transition into #F7F9F7 Content Surface */}
      <div className="relative z-10 w-full overflow-hidden leading-none" aria-hidden="true">
        <svg
          viewBox="0 0 1440 56"
          preserveAspectRatio="none"
          className="block h-7 w-full sm:h-12"
        >
          <path
            d="M 0 56 C 0 32, 32 28, 96 28 L 1344 28 C 1408 28, 1440 24, 1440 0 L 1440 56 Z"
            fill="#F7F9F7"
          />
        </svg>
      </div>
    </section>
  );
}
