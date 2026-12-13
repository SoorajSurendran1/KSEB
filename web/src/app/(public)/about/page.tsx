import React from "react";
import type { Metadata } from "next";
import { getPageBySlug, getPublishedMediaAssets } from "@/lib/cms/client";
import { getServerLanguage } from "@/lib/i18n/server";
import { dictionary, getDictionary } from "@/lib/i18n/dictionary";
import { PageBanner } from "@/components/public/page-banner";
import { AboutContent } from "@/components/public/about-content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getServerLanguage();
  const t = getDictionary(lang);
  return {
    title: t.about.title,
    description: t.site.officialPortalBadge,
  };
}

export default async function AboutPage() {
  const [page, photos] = await Promise.all([
    getPageBySlug("about"),
    getPublishedMediaAssets(),
  ]);

  return (
    <div>
      <PageBanner
        title={{
          ml: page?.title_ml ?? dictionary.ml.about.title,
          en: page?.title_en ?? dictionary.en.about.title,
        }}
        subtitle={
          page
            ? { ml: page.subtitle_ml, en: page.subtitle_en }
            : undefined
        }
      />
      <div className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-8 sm:py-10 lg:px-12 xl:px-16">
        <AboutContent page={page} photos={photos} />
      </div>
    </div>
  );
}
