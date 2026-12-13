import React from "react";
import type { Metadata } from "next";
import { getPublishedHistory } from "@/lib/cms/client";
import { getServerLanguage } from "@/lib/i18n/server";
import { dictionary, getDictionary } from "@/lib/i18n/dictionary";
import { PageBanner } from "@/components/public/page-banner";
import { HistoryTimeline } from "@/components/public/history-timeline";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getServerLanguage();
  const t = getDictionary(lang);
  return { title: t.history.title, description: t.history.subtitle };
}

export default async function HistoryPage() {
  const milestones = await getPublishedHistory();

  return (
    <div>
      <PageBanner
        title={{ ml: dictionary.ml.history.title, en: dictionary.en.history.title }}
        subtitle={{ ml: dictionary.ml.history.subtitle, en: dictionary.en.history.subtitle }}
      />
      <div className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-8 sm:py-10 lg:px-12 xl:px-16">
        <HistoryTimeline milestones={milestones} />
      </div>
    </div>
  );
}
