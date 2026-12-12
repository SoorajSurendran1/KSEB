import React from "react";
import { getSessionUser } from "@/lib/auth/session";
import { getAllVideosAdmin, getGalleryCategories } from "@/lib/cms/client";
import { VideoGalleryManager } from "@/components/admin/media-manager";

export const dynamic = "force-dynamic";

export default async function AdminVideosPage() {
  const [user, videos, categories] = await Promise.all([
    getSessionUser(),
    getAllVideosAdmin(),
    getGalleryCategories(),
  ]);
  return (
    <VideoGalleryManager
      initialVideos={videos}
      categories={categories}
      userRole={user?.role ?? "MEDIA_MANAGER"}
    />
  );
}
