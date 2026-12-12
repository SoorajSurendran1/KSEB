import React from "react";
import { getSessionUser } from "@/lib/auth/session";
import { getAllMediaAdmin, getGalleryCategories } from "@/lib/cms/client";
import { PhotoGalleryManager } from "@/components/admin/media-manager";

export const dynamic = "force-dynamic";

export default async function AdminGalleryPage() {
  const [user, photos, categories] = await Promise.all([
    getSessionUser(),
    getAllMediaAdmin(),
    getGalleryCategories(),
  ]);
  return (
    <PhotoGalleryManager
      initialPhotos={photos}
      categories={categories}
      userRole={user?.role ?? "MEDIA_MANAGER"}
    />
  );
}
