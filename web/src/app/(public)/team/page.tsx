import React from "react";
import type { Metadata } from "next";
import { getPublishedEmployees } from "@/lib/cms/client";
import { getServerLanguage } from "@/lib/i18n/server";
import { dictionary, getDictionary } from "@/lib/i18n/dictionary";
import { PageBanner } from "@/components/public/page-banner";
import { TeamDirectory } from "@/components/public/team-directory";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getServerLanguage();
  const t = getDictionary(lang);
  return { title: t.team.title, description: t.team.subtitle };
}

export default async function TeamPage() {
  const employees = await getPublishedEmployees();

  return (
    <div>
      <PageBanner
        title={{ ml: dictionary.ml.team.title, en: dictionary.en.team.title }}
        subtitle={{ ml: dictionary.ml.team.subtitle, en: dictionary.en.team.subtitle }}
      />
      <div className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-8 sm:py-10 lg:px-12 xl:px-16">
        <TeamDirectory employees={employees} />
      </div>
    </div>
  );
}
