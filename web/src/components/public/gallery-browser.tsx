"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Image as ImageIcon, Info, Play, Video as VideoIcon } from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import { pickLocalized } from "@/lib/i18n/dictionary";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import type { GalleryCategory, MediaAsset, VideoItem } from "@/types/cms";

export function GalleryBrowser({
  categories,
  photos,
  videos,
  initialTab = "photos",
}: {
  categories: GalleryCategory[];
  photos: MediaAsset[];
  videos: VideoItem[];
  initialTab?: "photos" | "videos";
}) {
  const { lang, t } = useLanguage();
  const [tab, setTab] = useState<"photos" | "videos">(initialTab);
  const [categoryId, setCategoryId] = useState<string>("all");
  const [activePhoto, setActivePhoto] = useState<MediaAsset | null>(null);
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);

  const filteredPhotos = useMemo(() => {
    if (categoryId === "all") return photos;
    return photos.filter((p) => p.category_id === categoryId);
  }, [photos, categoryId]);

  const filteredVideos = useMemo(() => {
    if (categoryId === "all") return videos;
    return videos.filter((v) => v.category_id === categoryId);
  }, [videos, categoryId]);

  const activePhotoIndex = activePhoto
    ? filteredPhotos.findIndex((p) => p.id === activePhoto.id)
    : -1;

  const stepPhoto = (delta: number) => {
    if (filteredPhotos.length === 0 || activePhotoIndex < 0) return;
    const nextIdx =
      (activePhotoIndex + delta + filteredPhotos.length) % filteredPhotos.length;
    setActivePhoto(filteredPhotos[nextIdx]);
  };

  useEffect(() => {
    if (!activePhoto) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") stepPhoto(-1);
      if (e.key === "ArrowRight") stepPhoto(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePhoto, activePhotoIndex, filteredPhotos]);

  return (
    <div className="space-y-6">
      {/* Tabs & Category Filters */}
      <div className="flex flex-col gap-4 rounded-xl border border-[#D7E0D9] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2" role="tablist">
          <Button
            type="button"
            role="tab"
            aria-selected={tab === "photos"}
            variant={tab === "photos" ? "default" : "outline"}
            onClick={() => setTab("photos")}
          >
            <ImageIcon className="h-4 w-4" aria-hidden="true" />
            <span>{t.gallery.photosTab}</span>
          </Button>
          <Button
            type="button"
            role="tab"
            aria-selected={tab === "videos"}
            variant={tab === "videos" ? "secondary" : "outline"}
            onClick={() => setTab("videos")}
          >
            <VideoIcon className="h-4 w-4" aria-hidden="true" />
            <span>{t.gallery.videosTab}</span>
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant={categoryId === "all" ? "default" : "outline"}
            onClick={() => setCategoryId("all")}
          >
            {t.gallery.allCategories}
          </Button>
          {categories.map((cat) => (
            <Button
              key={cat.id}
              type="button"
              size="sm"
              variant={categoryId === cat.id ? "default" : "outline"}
              onClick={() => setCategoryId(cat.id)}
            >
              {pickLocalized(
                cat as unknown as Record<string, unknown>,
                "name",
                lang
              )}
            </Button>
          ))}
        </div>
      </div>

      {/* Photo Grid */}
      {tab === "photos" && (
        <>
          {filteredPhotos.length === 0 ? (
            <Card>
              <CardContent className="flex items-center gap-3 p-8 text-[#526259]">
                <Info className="h-5 w-5 shrink-0" aria-hidden="true" />
                <p>{t.gallery.emptyPhotos}</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredPhotos.map((photo) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setActivePhoto(photo)}
                  className="group overflow-hidden rounded-xl border border-[#D7E0D9] bg-white text-left shadow-xs transition-colors hover:border-[#176B45] cursor-pointer"
                >
                  <div className="aspect-[3/2] w-full overflow-hidden bg-[#EEF2EE]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.thumbnail_url}
                      alt={pickLocalized(
                        photo as unknown as Record<string, unknown>,
                        "alt",
                        lang
                      )}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="space-y-1.5 p-4">
                    <Badge variant="muted">
                      {pickLocalized(
                        photo as unknown as Record<string, unknown>,
                        "category",
                        lang
                      )}
                    </Badge>
                    <h3 className="text-base font-bold text-[#17231D]">
                      {pickLocalized(
                        photo as unknown as Record<string, unknown>,
                        "title",
                        lang
                      )}
                    </h3>
                    <p className="text-sm text-[#526259] line-clamp-2">
                      {pickLocalized(
                        photo as unknown as Record<string, unknown>,
                        "description",
                        lang
                      )}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {/* Video Grid (never autoplays!) */}
      {tab === "videos" && (
        <>
          {filteredVideos.length === 0 ? (
            <Card>
              <CardContent className="flex items-center gap-3 p-8 text-[#526259]">
                <Info className="h-5 w-5 shrink-0" aria-hidden="true" />
                <p>{t.gallery.emptyVideos}</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredVideos.map((video) => (
                <Card key={video.id} className="overflow-hidden">
                  <div className="relative aspect-video w-full bg-[#17231D]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={video.thumbnail_url}
                      alt={pickLocalized(
                        video as unknown as Record<string, unknown>,
                        "title",
                        lang
                      )}
                      loading="lazy"
                      className="h-full w-full object-cover opacity-90"
                    />
                    <span className="absolute bottom-2 right-2 rounded bg-black/80 px-2 py-0.5 text-xs font-semibold text-white">
                      {video.duration_label}
                    </span>
                  </div>
                  <CardContent className="space-y-3 p-4">
                    <Badge variant="secondary">
                      {pickLocalized(
                        video as unknown as Record<string, unknown>,
                        "category",
                        lang
                      )}
                    </Badge>
                    <h3 className="text-base font-bold text-[#17231D]">
                      {pickLocalized(
                        video as unknown as Record<string, unknown>,
                        "title",
                        lang
                      )}
                    </h3>
                    <p className="text-sm text-[#526259]">
                      {pickLocalized(
                        video as unknown as Record<string, unknown>,
                        "description",
                        lang
                      )}
                    </p>
                    <Button
                      type="button"
                      variant="secondary"
                      className="w-full"
                      onClick={() => setActiveVideo(video)}
                    >
                      <Play className="h-4 w-4" aria-hidden="true" />
                      <span>{t.gallery.playVideo}</span>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </>
      )}

      {/* Lightbox Modal for Photos */}
      <Dialog
        open={Boolean(activePhoto)}
        onOpenChange={(open) => !open && setActivePhoto(null)}
      >
        <DialogContent>
          {activePhoto && (
            <div className="space-y-4">
              <DialogTitle>
                {pickLocalized(
                  activePhoto as unknown as Record<string, unknown>,
                  "title",
                  lang
                )}
              </DialogTitle>
              <div className="overflow-hidden rounded-lg bg-[#EEF2EE]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activePhoto.file_url}
                  alt={pickLocalized(
                    activePhoto as unknown as Record<string, unknown>,
                    "alt",
                    lang
                  )}
                  className="max-h-[65vh] w-full object-contain"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-[#526259]">
                  {pickLocalized(
                    activePhoto as unknown as Record<string, unknown>,
                    "description",
                    lang
                  )}
                </p>
                {filteredPhotos.length > 1 && (
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      type="button"
                      size="icon"
                      variant="outline"
                      aria-label="Previous photo"
                      onClick={() => stepPhoto(-1)}
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    </Button>
                    <Button
                      type="button"
                      size="icon"
                      variant="outline"
                      aria-label="Next photo"
                      onClick={() => stepPhoto(1)}
                    >
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Video Player Modal (explicit user click only, no autoplay) */}
      <Dialog
        open={Boolean(activeVideo)}
        onOpenChange={(open) => !open && setActiveVideo(null)}
      >
        <DialogContent>
          {activeVideo && (
            <div className="space-y-4">
              <DialogTitle>
                {pickLocalized(
                  activeVideo as unknown as Record<string, unknown>,
                  "title",
                  lang
                )}
              </DialogTitle>
              <div className="aspect-video w-full overflow-hidden rounded-lg bg-black">
                <iframe
                  src={activeVideo.video_url}
                  title={pickLocalized(
                    activeVideo as unknown as Record<string, unknown>,
                    "title",
                    lang
                  )}
                  className="h-full w-full"
                  allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
              <p className="text-sm text-[#526259]">
                {pickLocalized(
                  activeVideo as unknown as Record<string, unknown>,
                  "description",
                  lang
                )}
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
