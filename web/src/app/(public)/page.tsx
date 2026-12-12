import React from "react";
import {
  getOfficeSettings,
  getPublishedAnnouncements,
  getPublishedEmployees,
  getPublishedHistory,
  getPublishedMediaAssets,
  getPublishedOffers,
  getPublishedVideos,
} from "@/lib/cms/client";
import { HomeContent } from "@/components/public/home-content";

export const dynamic = "force-dynamic";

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
