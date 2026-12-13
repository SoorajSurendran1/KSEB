"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Image as ImageIcon,
  Info,
  Play,
  Video as VideoIcon,
} from "lucide-react";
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

const VIDEO_GUIDES: Record<
  string,
  {
    steps_ml: string[];
    steps_en: string[];
    portalUrl?: string;
    portalLabel_ml?: string;
    portalLabel_en?: string;
  }
> = {
  "/guides/elcb-safety": {
    steps_ml: [
      "1. പ്രധാന ഡിസ്ട്രിബ്യൂഷൻ ബോർഡിലെ ELCB / RCCB സ്വിച്ച് കണ്ടെത്തുക.",
      "2. ഉപകരണത്തിലെ 'T' (Test) ബട്ടൺ മാസത്തിലൊരിക്കൽ അമർത്തുക.",
      "3. സ്വിച്ച് ഉടൻ 'OFF' ആകുന്നുവെങ്കിൽ സുരക്ഷാ സംവിധാനം കൃത്യമായി പ്രവർത്തിക്കുന്നു; ഇല്ലെങ്കിൽ ലൈസൻസുള്ള ഇലക്ട്രീഷ്യനെ കൊണ്ട് പരിശോധിപ്പിക്കുക.",
    ],
    steps_en: [
      "1. Locate the ELCB / RCCB breaker inside your main distribution board.",
      "2. Press the marked 'T' (Test) button once every month.",
      "3. Confirm the breaker trips to OFF immediately; if it fails to trip, have a licensed electrician inspect it.",
    ],
    portalUrl: "https://kseb.in",
    portalLabel_ml: "കെ.എസ്.ഇ.ബി. സുരക്ഷാ മാർഗ്ഗനിർദ്ദേശങ്ങൾ",
    portalLabel_en: "KSEB Safety Guidelines",
  },
  "/guides/solar-net-metering": {
    steps_ml: [
      "1. pmsuryaghar.gov.in പോർട്ടലിൽ KSEB കൺസ്യൂമർ നമ്പർ ഉപയോഗിച്ച് രജിസ്റ്റർ ചെയ്യുക.",
      "2. KSEB സെക്ഷൻ ഓഫീസിൽ നിന്നുള്ള ഫീസിബിലിറ്റി അംഗീകാരത്തിന് ശേഷം സോളാർ പ്ലാന്റ് സ്ഥാപിക്കുക.",
      "3. ബൈ-ഡയറക്ഷണൽ നെറ്റ് മീറ്റർ കമ്മീഷൻ ചെയ്തതിന് ശേഷം അധിക വൈദ്യുതിക്ക് ബിൽ ക്രെഡിറ്റ് ലഭിക്കും.",
    ],
    steps_en: [
      "1. Register on pmsuryaghar.gov.in with your 13-digit KSEB consumer number.",
      "2. Receive section feasibility approval and install rooftop panels via an empanelled vendor.",
      "3. Complete bi-directional net-meter commissioning for automatic solar export credits.",
    ],
    portalUrl: "https://pmsuryaghar.gov.in",
    portalLabel_ml: "PM Surya Ghar പോർട്ടൽ സന്ദർശിക്കുക",
    portalLabel_en: "Visit PM Surya Ghar Portal",
  },
};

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
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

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
      <div className="flex flex-col gap-4 rounded-2xl border border-[#D7E0D9] bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2" role="tablist">
          <Button
            type="button"
            role="tab"
            aria-selected={tab === "photos"}
            variant={tab === "photos" ? "default" : "outline"}
            className="rounded-full"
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
            className="rounded-full"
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
            className="min-h-[42px] rounded-full sm:min-h-[38px]"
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
              className="min-h-[42px] rounded-full sm:min-h-[38px]"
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
                  className="group overflow-hidden rounded-2xl border border-[#D7E0D9] bg-white text-left shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#176B45]/45 hover:shadow-md cursor-pointer"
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
              <div
                className="overflow-hidden rounded-lg bg-[#EEF2EE] touch-pan-y"
                onTouchStart={(e) => {
                  touchStartX.current = e.touches[0]?.clientX ?? null;
                }}
                onTouchEnd={(e) => {
                  const startX = touchStartX.current;
                  const endX = e.changedTouches[0]?.clientX;
                  touchStartX.current = null;
                  if (startX == null || endX == null || filteredPhotos.length <= 1) return;
                  const delta = endX - startX;
                  if (Math.abs(delta) >= 45) {
                    stepPhoto(delta < 0 ? 1 : -1);
                  }
                }}
              >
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
                    <span className="text-[11px] text-[#64736A] sm:hidden">
                      {lang === "ml" ? "സ്വൈപ്പ്" : "Swipe"}
                    </span>
                    <span className="rounded-full bg-[#EEF2EE] px-2.5 py-1 text-xs font-semibold text-[#526259]">
                      {activePhotoIndex + 1} / {filteredPhotos.length}
                    </span>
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
              {activeVideo.video_url.startsWith("/guides/") &&
              VIDEO_GUIDES[activeVideo.video_url] ? (
                <div className="space-y-4 rounded-xl border border-[#D7E0D9] bg-[#F7F9F7] p-4">
                  <div className="overflow-hidden rounded-lg bg-[#17231D]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={activeVideo.thumbnail_url}
                      alt={pickLocalized(
                        activeVideo as unknown as Record<string, unknown>,
                        "title",
                        lang
                      )}
                      className="aspect-video w-full object-cover"
                    />
                  </div>
                  <ul className="space-y-2.5 text-sm text-[#17231D]">
                    {(lang === "ml"
                      ? VIDEO_GUIDES[activeVideo.video_url].steps_ml
                      : VIDEO_GUIDES[activeVideo.video_url].steps_en
                    ).map((step) => (
                      <li key={step} className="flex items-start gap-2.5">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#176B45]"
                          aria-hidden="true"
                        />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                  {VIDEO_GUIDES[activeVideo.video_url].portalUrl && (
                    <a
                      href={VIDEO_GUIDES[activeVideo.video_url].portalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#176B45] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#125637] sm:text-sm"
                    >
                      <span>
                        {lang === "ml"
                          ? VIDEO_GUIDES[activeVideo.video_url].portalLabel_ml
                          : VIDEO_GUIDES[activeVideo.video_url].portalLabel_en}
                      </span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              ) : /^https:\/\/.+/.test(activeVideo.video_url) ? (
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
              ) : (
                <div className="flex items-center gap-3 rounded-xl border border-[#D7E0D9] bg-[#F7F9F7] p-4 text-sm text-[#526259]">
                  <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t.gallery.emptyVideos}</span>
                </div>
              )}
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
