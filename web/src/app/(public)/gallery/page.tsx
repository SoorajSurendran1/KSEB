import React from "react";
import type { Metadata } from "next";
import {
  getGalleryCategories,
  getPublishedMediaAssets,
  getPublishedVideos,
} from "@/lib/cms/client";
import { getServerLanguage } from "@/lib/i18n/server";
import { dictionary, getDictionary } from "@/lib/i18n/dictionary";
import { PageBanner } from "@/components/public/page-banner";
import { GalleryBrowser } from "@/components/public/gallery-browser";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getServerLanguage();
  const t = getDictionary(lang);
  return { title: t.gallery.title, description: t.gallery.subtitle };
}

export default async function GalleryPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const params = await searchParams;
  const initialTab = params.tab === "videos" ? "videos" : "photos";

  const [categories, photos, videos] = await Promise.all([
    getGalleryCategories(),
    getPublishedMediaAssets(),
    getPublishedVideos(),
  ]);

  return (
    <div>
      <PageBanner
        title={{ ml: dictionary.ml.gallery.title, en: dictionary.en.gallery.title }}
        subtitle={{ ml: dictionary.ml.gallery.subtitle, en: dictionary.en.gallery.subtitle }}
      />
      <div className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-8 sm:py-10 lg:px-12 xl:px-16">
        <GalleryBrowser
          categories={categories}
          photos={photos}
          videos={videos}
          initialTab={initialTab}
        />
      </div>
    </div>
  );
}
