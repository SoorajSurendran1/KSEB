import React from "react";
import type { Metadata } from "next";
import { getPublishedAnnouncements } from "@/lib/cms/client";
import { getServerLanguage } from "@/lib/i18n/server";
import { dictionary, getDictionary } from "@/lib/i18n/dictionary";
import { PageBanner } from "@/components/public/page-banner";
import { NewsBrowser } from "@/components/public/news-browser";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getServerLanguage();
  const t = getDictionary(lang);
  return { title: t.news.title, description: t.news.subtitle };
}

export default async function NewsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  const announcements = await getPublishedAnnouncements();

  return (
    <div>
      <PageBanner
        title={{ ml: dictionary.ml.news.title, en: dictionary.en.news.title }}
        subtitle={{ ml: dictionary.ml.news.subtitle, en: dictionary.en.news.subtitle }}
      />
      <div className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-8 sm:py-10 lg:px-12 xl:px-16">
        <NewsBrowser
          announcements={announcements}
          initialQuery={params.q ?? ""}
        />
      </div>
    </div>
  );
}
