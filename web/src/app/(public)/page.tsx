import React from "react";
import type { Metadata } from "next";
import {
  getOfficeSettings,
  getPublishedAnnouncements,
  getPublishedEmployees,
  getPublishedHistory,
  getPublishedMediaAssets,
  getPublishedOffers,
  getPublishedVideos,
} from "@/lib/cms/client";
import { getServerLanguage } from "@/lib/i18n/server";
import { pickLocalized } from "@/lib/i18n/dictionary";
import { HomeContent } from "@/components/public/home-content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const [lang, settings] = await Promise.all([
    getServerLanguage(),
    getOfficeSettings(),
  ]);
  const s = settings as unknown as Record<string, unknown>;
  return {
    title: { absolute: pickLocalized(s, "office_name", lang) },
    description: pickLocalized(s, "tagline", lang),
  };
}

export default async function HomePage() {
  const [
    settings,
    announcements,
    offers,
    employees,
    photos,
    videos,
    milestones,
  ] = await Promise.all([
    getOfficeSettings(),
    getPublishedAnnouncements(),
    getPublishedOffers(),
    getPublishedEmployees(),
    getPublishedMediaAssets(),
    getPublishedVideos(),
    getPublishedHistory(),
  ]);

  return (
    <HomeContent
      settings={settings}
      announcements={announcements}
      offers={offers}
      employees={employees}
      photos={photos}
      videos={videos}
      milestones={milestones}
    />
  );
}
