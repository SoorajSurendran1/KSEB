"use client";

import React from "react";
import { useLanguage } from "@/components/providers/language-provider";
import type { Language } from "@/types/cms";

export function PageBanner({
  title,
  subtitle,
}: {
  title: { ml: string; en: string } | string;
  subtitle?: { ml: string; en: string } | string;
}) {
  const { lang } = useLanguage();

  const resolveText = (val?: { ml: string; en: string } | string) => {
    if (!val) return "";
    if (typeof val === "string") return val;
    return val[lang as Language] || val.ml;
  };

  return (
    <section className="kseb-primary-gradient relative w-full overflow-hidden px-4 pt-24 pb-10 text-white sm:px-8 sm:pt-28 sm:pb-12 lg:px-12 lg:pt-32 lg:pb-14 xl:px-16">
      <div className="max-w-4xl space-y-2.5">
        <h1 className="text-3xl font-extrabold tracking-[-0.03em] text-white sm:text-4xl lg:text-5xl leading-[1.12]">
          {resolveText(title)}
        </h1>
        {subtitle && (
          <p className="max-w-3xl text-sm leading-relaxed text-white/90 sm:text-base">
            {resolveText(subtitle)}
          </p>
        )}
      </div>
    </section>
  );
}
