"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Bell,
  Building2,
  ChevronDown,
  Clock,
  CreditCard,
  ExternalLink,
  History,
  Image as ImageIcon,
  Mail,
  MapPin,
  Phone,
  Play,
  Plus,
  PlusCircle,
  ShieldAlert,
  Users,
} from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import { pickLocalized } from "@/lib/i18n/dictionary";
import { getOfferIcon } from "@/lib/offer-icons";
import { formatDate, getTodayIST, splitPhoneNumbers, toTelHref } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import type {
  Announcement,
  Employee,
  HistoryMilestone,
  MediaAsset,
  Offer,
  OfficeSettings,
  VideoItem,
} from "@/types/cms";

interface HomeContentProps {
  settings: OfficeSettings;
  announcements: Announcement[];
  offers: Offer[];
  employees: Employee[];
  photos: MediaAsset[];
  videos: VideoItem[];
  milestones: HistoryMilestone[];
}

export function HomeContent({
  settings,
  announcements,
  offers,
  employees,
  photos,
  videos,
  milestones,
}: HomeContentProps) {
  const { lang, t } = useLanguage();
  const [openHighlight, setOpenHighlight] = useState<number>(0);

  const urgentAnnouncement =
    announcements.find((a) => a.is_urgent) ?? announcements[0] ?? null;

  const officeName = pickLocalized(
    settings as unknown as Record<string, unknown>,
    "office_name",
    lang
  );
  const tagline = pickLocalized(
    settings as unknown as Record<string, unknown>,
    "tagline",
    lang
  );

  const highlights = [
    {
      title:
        lang === "ml"
          ? "മുതിർന്ന പൗരന്മാർക്കായി പ്രത്യേക ഹെൽപ്പ് ഡെസ്ക്"
          : "Priority Senior Citizen Help Desk",
      body:
        lang === "ml"
          ? "എല്ലാ പ്രവൃത്തി ദിവസങ്ങളിലും രാവിലെ 10 മുതൽ ഉച്ചയ്ക്ക് 1 വരെ ക്യൂ നിൽക്കാതെ മുൻഗണനാ സേവനം ലഭ്യമാണ്."
          : "Dedicated priority assistance counter every working day from 10:00 AM to 1:00 PM with zero queue wait.",
    },
    {
      title:
        lang === "ml"
          ? "11kV ഫീഡർ & എ.ബി.സി. കേബിൾ നവീകരണം"
          : "11kV Feeder & ABC Cable Modernization",
      body:
        lang === "ml"
          ? "മഴക്കാലത്തെ വൈദ്യുതി തടസ്സങ്ങൾ കുറയ്ക്കുന്നതിനായി പ്രധാന പാതകളിൽ ഇൻസുലേറ്റഡ് എ.ബി.സി. കേബിളുകൾ സ്ഥാപിച്ചു."
          : "Insulated Aerial Bunched Cables and automated sectionalizers reduce monsoon feeder interruptions by 65%.",
    },
    {
      title:
        lang === "ml"
          ? "പുരപ്പുറ സോളാർ ഫെസിലിറ്റേഷൻ ഡെസ്ക്"
          : "Rooftop Solar & Net-Metering Facilitation",
      body:
        lang === "ml"
          ? "PM Surya Ghar സോളാർ പദ്ധതിയുടെ ഫീസിബിലിറ്റി പരിശോധനയും നെറ്റ് മീറ്റർ കമ്മീഷനിംഗും വേഗത്തിൽ പൂർത്തിയാക്കുന്നു."
          : "Fast-track feasibility inspections and bi-directional net-meter commissioning for residential solar installations.",
    },
    {
      title:
        lang === "ml"
          ? "24x7 അടിയന്തര തകരാർ പരിഹാര ടീം"
          : "24x7 Rapid Fault Restoration",
      body:
        lang === "ml"
          ? "വൈദ്യുതി തകരാറുകളും സുരക്ഷാ പ്രശ്നങ്ങളും 1912 എന്ന ടോൾ-ഫ്രീ നമ്പറിൽ ഉടൻ റിപ്പോർട്ട് ചെയ്യാം."
          : "Round-the-clock field technicians coordinated through toll-free helpline 1912 for immediate fault response.",
    },
  ];

  return (
    <div className="kseb-subtle-gradient">
      {/* 3. Hero Section — Full-Bleed Kerala Misty Hills & Substation Hero */}
      <section className="kseb-hero-gradient relative w-full overflow-hidden pt-20 text-white sm:pt-24 lg:pt-28">
        {/* Responsive Art-Directed Background Photograph (Mobile 9:16 / Tablet 4:3 / Desktop 16:9) */}
        <picture>
          <source
            media="(max-width: 639px)"
            srcSet="/images/kumbazha-hero-mobile.jpg"
          />
          <source
            media="(max-width: 1023px)"
            srcSet="/images/kumbazha-hero-tablet.jpg"
          />
          <img
            src="/images/kumbazha-hero-desktop.jpg"
            alt=""
            aria-hidden="true"
            fetchPriority="high"
            decoding="async"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
          />
        </picture>
        {/* Subtle Dark-Forest Contrast Scrim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(23,35,29,0.58) 0%, rgba(23,35,29,0.22) 48%, rgba(6,48,35,0.52) 100%)",
          }}
        />
        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col justify-between gap-2 px-4 pb-2 sm:gap-6 sm:px-8 sm:pb-6 md:min-h-[240px] lg:min-h-[280px] lg:gap-8 lg:px-12 lg:pb-8 xl:min-h-[380px] xl:px-16">
          {/* Top Row: Clean Hero Landscape on Left + Desktop/Tablet Top-Right Tagline/CTAs */}
          <div className="flex flex-col items-start justify-end gap-5 md:flex-row">
            {/* Desktop/Tablet top-right tagline & CTAs (on mobile <768px these appear logically BELOW the H1) */}
            <div className="hidden max-w-md space-y-4 md:block md:text-left">
              <p className="text-base leading-relaxed text-white/95">
                {tagline}
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/offers"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#DCE6D3] px-5 py-2 text-sm font-semibold text-[#17231D] transition-colors hover:bg-white"
                >
                  <span>{t.home.heroCtaPrimary}</span>
                </Link>
                <Link
                  href="/news"
                  className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold text-white backdrop-blur-xs transition-colors ${
                    urgentAnnouncement?.is_urgent
                      ? "border border-[#FCA5A5]/75 bg-[#991B1B]/75 hover:bg-[#B42318]"
                      : "border border-white/50 bg-white/10 hover:bg-white/20"
                  }`}
                >
                  <Bell className="h-4 w-4" aria-hidden="true" />
                  <span>{t.home.heroCtaSecondary}</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Main Display Title + Mobile Tagline & CTAs */}
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
            <div className="max-w-4xl space-y-3">
              <h1 className="text-3xl font-extrabold tracking-[-0.03em] text-white sm:text-5xl lg:text-[3.5rem] leading-[1.12]">
                {officeName}
              </h1>
              <div className="flex flex-wrap items-center gap-2.5 pt-0.5 sm:gap-3">
                <span className="inline-flex items-center gap-2 text-base font-medium text-white/95 sm:text-2xl lg:text-3xl">
                  <ArrowRight className="h-5 w-5 sm:h-7 sm:w-7" aria-hidden="true" />
                  <span>
                    {lang === "ml"
                      ? "സുതാര്യമായ പൊതുജന സേവനം"
                      : "Transparent Citizen Services"}
                  </span>
                </span>
                <div className="flex items-center -space-x-2">
                  {employees.slice(0, 3).map((emp) => (
                    <span
                      key={emp.id}
                      title={emp.name_en}
                      className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-[#176B45] text-[11px] font-bold text-white sm:h-10 sm:w-10 sm:text-xs"
                    >
                      {emp.name_en.charAt(0)}
                    </span>
                  ))}
                  <Link
                    href="/team"
                    className="-ml-1 inline-flex h-11 w-11 items-center justify-center rounded-full"
                    aria-label={t.home.viewFullTeam}
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-[#17231D] text-xs font-bold text-white transition-colors hover:bg-[#176B45] sm:h-10 sm:w-10">
                      +
                    </span>
                  </Link>
                </div>
              </div>

              {/* Mobile-only tagline & CTAs in logical order right below Title */}
              <div className="space-y-3.5 pt-1 md:hidden">
                <p className="max-w-md text-sm leading-relaxed text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.55)] sm:text-base">
                  {tagline}
                </p>
                <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:gap-3">
                  <Link
                    href="/offers"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#DCE6D3] px-3.5 py-2 text-center text-xs leading-tight font-semibold text-[#17231D] transition-colors hover:bg-white sm:px-5 sm:text-sm"
                  >
                    <span>{t.home.heroCtaPrimary}</span>
                  </Link>
                  <Link
                    href="/news"
                    className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-center text-xs leading-tight font-semibold text-white backdrop-blur-xs transition-colors sm:gap-2 sm:px-5 sm:text-sm ${
                      urgentAnnouncement?.is_urgent
                        ? "border border-[#FCA5A5]/75 bg-[#991B1B]/80 hover:bg-[#B42318]"
                        : "border border-white/50 bg-white/10 hover:bg-white/20"
                    }`}
                  >
                    <Bell className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{t.home.heroCtaSecondary}</span>
                  </Link>
                </div>
              </div>
            </div>

            <a
              href="#quick-services"
              aria-label="Scroll to quick services"
              className="hidden h-16 w-16 shrink-0 items-center justify-center rounded-full border border-white/60 bg-white/10 text-white backdrop-blur-xs transition-colors hover:bg-white/20 md:inline-flex"
            >
              <ArrowDown className="h-5 w-5" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* 4. Official Consumer Portal & Quick-Access Strip (Transparent over Hero) */}
        <div className="kseb-services-strip relative z-10 w-full">
          <section
            id="quick-services"
            className="pt-1 pb-2 sm:py-5"
          >
          <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 min-[360px]:grid-cols-2 gap-1.5 px-3 sm:flex sm:flex-wrap sm:items-center sm:justify-center sm:gap-3.5 sm:px-8 lg:gap-4 lg:px-12 xl:px-16">
            <a
              href={settings.official_bill_payment_url}
              target="_blank"
              rel="noopener noreferrer"
              className="kseb-service-pill inline-flex min-h-[44px] items-center justify-between gap-1.5 rounded-2xl px-3 py-2 text-xs leading-tight font-semibold text-white transition-all duration-200 sm:min-h-[46px] sm:gap-2 sm:rounded-full sm:px-5 sm:text-sm"
            >
              <span className="flex items-center gap-2 min-w-0">
                <CreditCard className="h-4 w-4 shrink-0 text-[#E8B84A]" aria-hidden="true" />
                <span>{t.home.services.billPay}</span>
              </span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-white/80" aria-hidden="true" />
            </a>
            <a
              href={settings.official_consumer_portal_url}
              target="_blank"
              rel="noopener noreferrer"
              className="kseb-service-pill inline-flex min-h-[44px] items-center justify-between gap-1.5 rounded-2xl px-3 py-2 text-xs leading-tight font-semibold text-white transition-all duration-200 sm:min-h-[46px] sm:gap-2 sm:rounded-full sm:px-5 sm:text-sm"
            >
              <span className="flex items-center gap-2 min-w-0">
                <PlusCircle className="h-4 w-4 shrink-0 text-[#97DCB8]" aria-hidden="true" />
                <span>{t.home.services.newConnection}</span>
              </span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-white/80" aria-hidden="true" />
            </a>
            <a
              href={settings.official_complaint_url}
              target="_blank"
              rel="noopener noreferrer"
              className="kseb-service-pill inline-flex min-h-[44px] items-center justify-between gap-1.5 rounded-2xl px-3 py-2 text-xs leading-tight font-semibold text-white transition-all duration-200 sm:min-h-[46px] sm:gap-2 sm:rounded-full sm:px-5 sm:text-sm"
            >
              <span className="flex items-center gap-2 min-w-0">
                <ShieldAlert className="h-4 w-4 shrink-0 text-[#E8B84A]" aria-hidden="true" />
                <span>{t.home.services.complaint}</span>
              </span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-white/80" aria-hidden="true" />
            </a>
            <Link
              href="/about"
              className="kseb-service-pill inline-flex min-h-[44px] items-center gap-2 rounded-2xl px-3 py-2 text-xs leading-tight font-semibold text-white transition-all duration-200 sm:min-h-[46px] sm:rounded-full sm:px-5 sm:text-sm"
            >
              <Building2 className="h-4 w-4 shrink-0 text-[#97DCB8]" aria-hidden="true" />
              <span>{t.nav.about}</span>
            </Link>
            <Link
              href="/gallery"
              className="kseb-service-pill inline-flex min-h-[44px] items-center gap-2 rounded-2xl px-3 py-2 text-xs leading-tight font-semibold text-white transition-all duration-200 sm:min-h-[46px] sm:rounded-full sm:px-5 sm:text-sm"
            >
              <ImageIcon className="h-4 w-4 shrink-0 text-[#97DCB8]" aria-hidden="true" />
              <span>{t.nav.gallery}</span>
            </Link>
            <Link
              href="/history"
              className="kseb-service-pill inline-flex min-h-[44px] items-center gap-2 rounded-2xl px-3 py-2 text-xs leading-tight font-semibold text-white transition-all duration-200 sm:min-h-[46px] sm:rounded-full sm:px-5 sm:text-sm"
            >
              <History className="h-4 w-4 shrink-0 text-[#97DCB8]" aria-hidden="true" />
              <span>{t.nav.history}</span>
            </Link>
          </div>
        </section>

        {/* Exact S-Curve Border Transition (Left curves down-in, Right curves up-out) */}
        <div className="w-full overflow-hidden leading-none" aria-hidden="true">
          <svg
            viewBox="0 0 1440 56"
            preserveAspectRatio="none"
            className="block h-7 w-full sm:h-14"
          >
            <path
              d="M 0 56 C 0 32, 32 28, 96 28 L 1344 28 C 1408 28, 1440 24, 1440 0 L 1440 56 Z"
              fill="#F7F9F7"
            />
          </svg>
        </div>
        </div>
      </section>

      {/* Light Surface Section Below */}
      <div className="kseb-subtle-gradient">
          {/* 4B. Bento Consumer Hub */}
          <section className="mx-auto w-full max-w-[1440px] px-4 pt-5 pb-10 sm:px-8 sm:py-14 lg:px-12 xl:px-16">
        <div className="grid items-center gap-7 sm:gap-10 md:grid-cols-12">
          <div className="flex flex-col justify-between gap-6 sm:gap-8 md:col-span-5">
            <div className="space-y-4 sm:space-y-5">
              <h2 className="text-[1.65rem] font-extrabold tracking-[-0.035em] leading-[1.15] text-[#111312] sm:text-4xl lg:text-[2.85rem]">
                {lang === "ml"
                  ? "വൈദ്യുതി സേവനങ്ങൾ വേഗത്തിൽ കണ്ടെത്താം"
                  : "Quick Access to Public Power Services"}
              </h2>
              <p className="max-w-md text-sm leading-relaxed text-[#526259] sm:text-base">
                {lang === "ml"
                  ? "കുമ്പഴ സെക്ഷൻ ഓഫീസിലെ അറിയിപ്പുകൾ, പദ്ധതികൾ, അടിയന്തര സഹായം എന്നിവ ഒറ്റ ക്ലിക്കിൽ ലഭ്യമാണ്."
                  : "Search official Kumbazha section notices, explore active schemes, or reach our 24x7 emergency helpline."}
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <div className="flex items-center -space-x-3">
                <Link
                  href="/gallery?tab=videos"
                  aria-label={t.home.videoPreviewTitle}
                  className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full border-2 border-white bg-[#111312] text-white shadow-sm hover:bg-[#176B45]"
                >
                  <Play className="h-5 w-5 fill-current" aria-hidden="true" />
                </Link>
                {employees.slice(0, 2).map((emp) => (
                  <Link
                    key={emp.id}
                    href="/team"
                    title={emp.name_en}
                    className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-white bg-[#DCE6D3] text-sm font-bold text-[#17231D] shadow-xs hover:z-20"
                  >
                    {emp.name_en.charAt(0)}
                  </Link>
                ))}
              </div>
              <div className="text-xs leading-snug text-[#526259]">
                <p className="font-bold text-[#111312]">{t.home.meetTeamTitle}</p>
                <p>{settings.office_code}</p>
              </div>
            </div>
          </div>

          <div className="space-y-4 md:col-span-7">
            <div
              className={`relative flex min-h-[230px] flex-col justify-between overflow-hidden rounded-3xl p-6 text-white sm:min-h-[250px] sm:p-8 ${
                urgentAnnouncement?.is_urgent ? "" : "kseb-featured-gradient"
              }`}
              style={
                urgentAnnouncement?.is_urgent
                  ? {
                      background:
                        "linear-gradient(135deg, #6E1414 0%, #991B1B 55%, #B42318 100%)",
                    }
                  : undefined
              }
            >
              <div className="space-y-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                    urgentAnnouncement?.is_urgent
                      ? "bg-[#FEF3F2] text-[#991B1B]"
                      : "bg-white/20 text-white"
                  }`}
                >
                  <span>
                    {urgentAnnouncement?.is_urgent
                      ? t.home.urgentBadge
                      : t.home.latestNewsTitle}
                  </span>
                </span>
                <h3 className="max-w-xl text-2xl font-bold tracking-[-0.02em] leading-snug text-white sm:text-3xl">
                  {urgentAnnouncement
                    ? pickLocalized(
                        urgentAnnouncement as unknown as Record<string, unknown>,
                        "title",
                        lang
                      )
                    : t.home.latestNewsTitle}
                </h3>
              </div>

              <div className="pt-6">
                <Link
                  href="/news"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-white/95 px-5 py-2.5 text-sm font-semibold text-[#111312] shadow-xs transition-colors hover:bg-white"
                >
                  <span>{t.home.viewAllNews}</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-2xl bg-[var(--kseb-ink)] px-4 py-3 text-white sm:rounded-full sm:px-6 sm:py-4">
              <span className="text-base font-bold tracking-tight sm:text-2xl whitespace-nowrap">
                1912 • 24x7
              </span>
              <span className="text-xs leading-snug font-medium text-white/90 sm:text-base text-right">
                {t.contact.emergency}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <Link
                href="/about"
                className="group flex min-h-[135px] flex-col justify-between rounded-2xl bg-[var(--kseb-sage)] p-4 text-[var(--kseb-ink)] transition-colors hover:bg-[var(--kseb-sage-hover)] sm:min-h-[155px] sm:rounded-3xl sm:p-6"
              >
                <h3 className="text-sm font-bold leading-snug tracking-tight sm:text-xl">
                  {t.about.title}
                </h3>
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--kseb-surface)] text-[var(--kseb-ink)] shadow-xs sm:h-10 sm:w-10">
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </Link>

              <Link
                href="/contact"
                className="group flex min-h-[135px] flex-col justify-between rounded-2xl bg-[var(--kseb-secondary)] p-4 text-white transition-colors hover:bg-[var(--kseb-secondary-hover)] sm:min-h-[155px] sm:rounded-3xl sm:p-6"
              >
                <h3 className="text-sm font-bold leading-snug tracking-tight sm:text-xl">
                  {t.home.contactPreviewTitle}
                </h3>
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--kseb-surface)] text-[var(--kseb-ink)] shadow-xs sm:h-10 sm:w-10">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. About Our Office + Big 3-Column Metrics */}
      <section className="mx-auto w-full max-w-[1440px] px-4 py-12 sm:px-8 sm:py-16 lg:px-12 xl:px-16">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#64736A]">
              {t.nav.about}
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-[#17231D] sm:text-4xl leading-tight">
              {lang === "ml"
                ? "വിശ്വസനീയമായ സേവനം. ജനങ്ങളാൽ നയിക്കപ്പെടുന്നത്."
                : "Driven by Public Service. Powered by Reliability."}
            </h2>
            <p className="text-sm text-[#526259] sm:text-base leading-relaxed">
              {lang === "ml"
                ? "28,000-ത്തിലധികം ഗാർഹിക, വാണിജ്യ, കാർഷിക ഉപഭോക്താക്കൾക്ക് തടസ്സരഹിതമായ വൈദ്യുതിയും വേഗത്തിലുള്ള തകരാർ പരിഹാരവും ഉറപ്പാക്കുന്ന പ്രാദേശിക സെക്ഷൻ ഓഫീസ്."
                : "Serving over 28,000 domestic, commercial, and agricultural consumers with modernized 11kV feeders, rapid fault restoration, and dedicated citizen support."}
            </p>
            <div className="pt-2">
              <Link
                href="/about"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#DCE6D3] px-6 py-2.5 text-sm font-semibold text-[#17231D] transition-colors hover:bg-[#C8D7BC]"
              >
                <span>{t.common.readMore}</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="kseb-secondary-gradient relative overflow-hidden rounded-3xl border border-white/15 p-6 text-white shadow-sm sm:p-8">
              <div className="grid gap-4 sm:grid-cols-2 items-center">
                <div className="space-y-3">
                  <Badge variant="highlight" className="bg-[#E8B84A] text-[#17231D]">
                    {settings.office_code}
                  </Badge>
                  <p className="text-lg font-bold text-white">
                    {lang === "ml"
                      ? "24x7 അടിയന്തര സഹായം"
                      : "24x7 Emergency Support"}
                  </p>
                  <p className="text-2xl font-extrabold text-[#E8B84A]">
                    {settings.phone_emergency}
                  </p>
                  <p className="text-xs text-white/85">
                    {pickLocalized(
                      settings as unknown as Record<string, unknown>,
                      "working_hours",
                      lang
                    )}
                  </p>
                </div>
                <div className="overflow-hidden rounded-2xl border border-white/60 bg-white">
                  <Image
                    src="/images/kumbazha-substation.jpg"
                    alt={officeName}
                    width={800}
                    height={600}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3 Big Metrics Row (side-by-side on mobile & desktop) */}
        <div className="mt-8 grid grid-cols-3 gap-1.5 border-y border-[#EEF2EE] py-5 text-center sm:mt-12 sm:gap-6 sm:py-8 sm:text-left">
          <div>
            <p className="text-xl font-bold tracking-tight text-[#17231D] sm:text-5xl">
              28K+
            </p>
            <p className="mt-1 text-[10.5px] leading-tight text-[#64736A] min-[360px]:text-[11px] sm:text-sm sm:leading-snug">
              {lang === "ml" ? "ഉപഭോക്താക്കൾ" : "Active Consumers"}
            </p>
          </div>
          <div>
            <p className="text-xl font-bold tracking-tight text-[#17231D] sm:text-5xl">
              1974
            </p>
            <p className="mt-1 text-[10.5px] leading-tight text-[#64736A] min-[360px]:text-[11px] sm:text-sm sm:leading-snug">
              {lang === "ml" ? "സ്ഥാപിത വർഷം" : "Established"}
            </p>
          </div>
          <div>
            <p className="text-xl font-bold tracking-tight text-[#17231D] sm:text-5xl">
              65%
            </p>
            <p className="mt-1 text-[10.5px] leading-tight text-[#64736A] min-[360px]:text-[11px] sm:text-sm sm:leading-snug">
              {lang === "ml"
                ? "തകരാർ കുറവ് (ABC)"
                : "Fault Reduction"}
            </p>
          </div>
        </div>
      </section>
      </div>

      {/* 6. Current Schemes & Offers — Deep Forest Gradient + Translucent Glass Cards */}
      <section className="kseb-primary-gradient w-full px-4 py-12 text-white sm:px-8 sm:py-16 lg:px-12 xl:px-16">
        <div className="mx-auto w-full max-w-[1440px]">
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#E8B84A]">
              {t.nav.offers}
            </span>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {t.home.currentOffersTitle}
            </h2>
          </div>
          <Link
            href="/offers"
            className="inline-flex min-h-[44px] items-center gap-2 self-start rounded-full bg-[var(--kseb-sage)] px-5 py-2 text-sm font-semibold text-[var(--kseb-text)] transition-colors hover:bg-white xl:min-h-[40px]"
          >
            <span>{t.home.viewAllOffers}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <p className="mb-3 text-xs font-medium text-white/70 sm:hidden">
          {lang === "ml" ? "കൂടുതൽ കാണാൻ ഇടത്തോട്ട് സ്വൈപ്പ് ചെയ്യുക →" : "Swipe to explore schemes →"}
        </p>

        <div className="kseb-no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
          {(() => {
            const today = getTodayIST();
            const currentOffers = offers.filter(
              (o) => o.status !== "archived" && o.expiry_date >= today
            );
            const displayOffers = (currentOffers.length > 0 ? currentOffers : offers).slice(0, 3);
            return displayOffers.map((offer) => {
              const OfferIcon = getOfferIcon(offer);
              const isUpcoming = offer.start_date > today;
              const statusLabel =
                offer.expiry_date < today
                  ? t.offers.statusExpired
                  : isUpcoming
                  ? t.offers.statusUpcoming
                  : t.offers.statusActive;
              return (
                <div
                  key={offer.id}
                  className="kseb-glass-surface flex w-[84vw] max-w-[340px] shrink-0 snap-start flex-col justify-between rounded-2xl p-5 transition-colors hover:bg-white/15 sm:w-auto sm:max-w-none sm:p-6"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E8B84A]/20 text-[#E8B84A]">
                        <OfferIcon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#DCE6D3]">
                          {statusLabel}
                        </span>
                        <span className="text-xs font-medium text-white/80">
                          {formatDate(offer.expiry_date, lang)}
                        </span>
                      </div>
                    </div>
                    <h3 className="text-lg font-bold text-white">
                      {pickLocalized(
                        offer as unknown as Record<string, unknown>,
                        "title",
                        lang
                      )}
                    </h3>
                    <p className="text-sm text-white/85 line-clamp-3">
                      {pickLocalized(
                        offer as unknown as Record<string, unknown>,
                        "description",
                        lang
                      )}
                    </p>
                  </div>
                  <div className="pt-3">
                    <Link
                      href="/offers"
                      className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[#DCE6D3] hover:text-white"
                    >
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#E8B84A] text-[#17231D]">
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <span>{t.common.readMore}</span>
                    </Link>
                  </div>
                </div>
              );
            });
          })()}
        </div>
        </div>
      </section>

      {/* 7. Office Highlights Split Section with Accordion */}
      <section className="mx-auto w-full max-w-[1440px] px-4 py-12 sm:px-8 sm:py-16 lg:px-12 xl:px-16">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-[#D7E0D9] bg-[#F7F9F7]">
              <Image
                src="/images/rooftop-solar.jpg"
                alt={t.home.highlightsTitle}
                width={800}
                height={600}
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>

          <div className="space-y-5 lg:col-span-7">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#64736A]">
                {t.home.highlightsTitle}
              </span>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#17231D] sm:text-3xl">
                {lang === "ml"
                  ? "വിശ്വാസത്തിലും കാര്യക്ഷമതയിലും അധിഷ്ഠിതം"
                  : "Built on Trust, Driven by Citizen Service"}
              </h2>
            </div>

            <div className="divide-y divide-[#D7E0D9] border-y border-[#D7E0D9]">
              {highlights.map((item, idx) => {
                const isOpen = openHighlight === idx;
                return (
                  <div key={item.title} className="py-2">
                    <button
                      type="button"
                      onClick={() => setOpenHighlight(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="flex min-h-[44px] w-full items-center justify-between gap-3 py-1.5 text-left font-semibold text-[#17231D] cursor-pointer"
                    >
                      <span className="text-sm sm:text-base">{item.title}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#526259] transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-2 text-sm text-[#526259] leading-relaxed">
                        {item.body}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div>
              <Link
                href="/team"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#DCE6D3] px-5 py-2 text-sm font-semibold text-[#17231D] hover:bg-[#C8D7BC]"
              >
                <Users className="h-4 w-4" aria-hidden="true" />
                <span>{t.home.viewFullTeam}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Photo & Video Gallery Showcase — Deep Teal-Forest Gradient */}
      <section className="kseb-secondary-gradient border-y border-white/15 py-12 text-white sm:py-16">
        <div className="mx-auto w-full max-w-[1440px] space-y-8 px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="text-center space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#E8B84A]">
              {t.nav.gallery}
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {t.gallery.title}
            </h2>
          </div>

          <p className="text-xs font-medium text-white/75 sm:hidden">
            {lang === "ml" ? "കൂടുതൽ കാണാൻ ഇടത്തോട്ട് സ്വൈപ്പ് ചെയ്യുക →" : "Swipe to explore gallery →"}
          </p>

          <div className="kseb-no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
            {photos.slice(0, 3).map((photo) => (
              <Link
                key={photo.id}
                href="/gallery"
                className="group w-[80vw] max-w-[320px] shrink-0 snap-start space-y-3 rounded-2xl border border-white/15 bg-white/10 p-3 backdrop-blur-xs transition-colors hover:bg-white/15 sm:w-auto sm:max-w-none"
              >
                <div className="aspect-[4/3] overflow-hidden rounded-xl bg-black/20">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.thumbnail_url}
                    alt={pickLocalized(
                      photo as unknown as Record<string, unknown>,
                      "alt",
                      lang
                    )}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="px-1 pb-1">
                  <p className="text-xs font-medium text-[#E8B84A]">
                    {pickLocalized(
                      photo as unknown as Record<string, unknown>,
                      "category",
                      lang
                    )}
                  </p>
                  <h3 className="text-base font-bold text-white">
                    {pickLocalized(
                      photo as unknown as Record<string, unknown>,
                      "title",
                      lang
                    )}
                  </h3>
                </div>
              </Link>
            ))}
          </div>

          {/* Video strip (click-to-open, never autoplays) */}
          {videos.length > 0 && (
            <div className="grid gap-4 pt-2 md:grid-cols-2">
              {videos.slice(0, 2).map((video) => (
                <Link
                  key={video.id}
                  href="/gallery?tab=videos"
                  className="flex items-center gap-3 rounded-2xl border border-[#D7E0D9] bg-white p-2.5 transition-colors hover:border-[#176B45] sm:gap-4 sm:p-3"
                >
                  <div className="relative aspect-video w-24 shrink-0 overflow-hidden rounded-xl bg-[#17231D] sm:w-32">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={video.thumbnail_url}
                      alt={pickLocalized(
                        video as unknown as Record<string, unknown>,
                        "title",
                        lang
                      )}
                      loading="lazy"
                      className="h-full w-full object-cover opacity-85"
                    />
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#17231D]">
                        <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                      </span>
                    </span>
                  </div>
                  <div className="min-w-0">
                    <span className="text-[11px] font-semibold text-[#164B70]">
                      {video.duration_label}
                    </span>
                    <h3 className="text-sm font-bold text-[#17231D] line-clamp-2">
                      {pickLocalized(
                        video as unknown as Record<string, unknown>,
                        "title",
                        lang
                      )}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#526259] line-clamp-2">
                      {pickLocalized(
                        video as unknown as Record<string, unknown>,
                        "description",
                        lang
                      )}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}

          <div className="text-center pt-2">
            <Link
              href="/gallery"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#DCE6D3] px-6 py-2.5 text-sm font-semibold text-[#17231D] hover:bg-[#C8D7BC]"
            >
              <span>{t.home.viewGallery}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 9. Meet Our Officers & Staff */}
      <section className="mx-auto w-full max-w-[1440px] px-4 py-12 sm:px-8 sm:py-16 lg:px-12 xl:px-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#64736A]">
              {t.nav.team}
            </span>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#17231D] sm:text-3xl">
              {t.home.meetTeamTitle}
            </h2>
          </div>
          <Link
            href="/team"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#DCE6D3] px-5 py-2 text-sm font-semibold text-[#17231D] hover:bg-[#C8D7BC] xl:min-h-[40px]"
          >
            <span>{t.home.viewFullTeam}</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {employees.slice(0, 4).map((emp) => (
            <div
              key={emp.id}
              className="rounded-2xl border border-[#EEF2EE] bg-[#F7F9F7] p-4 sm:p-5"
            >
              <div className="mb-3 flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-[#176B45] text-base font-bold text-white">
                {emp.photo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={emp.photo_url}
                    alt={pickLocalized(
                      emp as unknown as Record<string, unknown>,
                      "name",
                      lang
                    )}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span>{emp.name_en.charAt(0)}</span>
                )}
              </div>
              <h3 className="text-base font-bold text-[#17231D]">
                {pickLocalized(
                  emp as unknown as Record<string, unknown>,
                  "name",
                  lang
                )}
              </h3>
              <p className="text-xs font-semibold text-[#176B45]">
                {pickLocalized(
                  emp as unknown as Record<string, unknown>,
                  "designation",
                  lang
                )}
              </p>
              <p className="mt-2 text-xs text-[#526259] line-clamp-2">
                {pickLocalized(
                  emp as unknown as Record<string, unknown>,
                  "responsibilities",
                  lang
                )}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 10. Latest Announcements & Updates */}
      <section className="kseb-subtle-gradient border-t border-[var(--kseb-border)] py-12 sm:py-14">
        <div className="mx-auto w-full max-w-[1440px] space-y-8 px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="text-center space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#64736A]">
              {t.nav.news}
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-[#17231D] sm:text-3xl">
              {t.home.latestNewsTitle}
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {announcements.slice(0, 3).map((item) => (
              <Link
                key={item.id}
                href="/news"
                className="flex flex-col justify-between rounded-2xl border border-[var(--kseb-border)] bg-[var(--kseb-surface)] p-5 shadow-xs transition-colors hover:border-[var(--kseb-primary)]"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant={item.is_urgent ? "highlight" : "secondary"}>
                      {t.news.categories[item.category]}
                    </Badge>
                    <span className="text-xs text-[#64736A]">
                      {formatDate(item.published_at, lang)}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#17231D]">
                    {pickLocalized(
                      item as unknown as Record<string, unknown>,
                      "title",
                      lang
                    )}
                  </h3>
                  <p className="text-sm text-[#526259] line-clamp-2">
                    {pickLocalized(
                      item as unknown as Record<string, unknown>,
                      "summary",
                      lang
                    )}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#176B45]">
                  {t.common.readMore} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>

          {/* 11. Office History (Deep Forest Card) & 12. Contact Summary (Light Surface Card) */}
          <div className="grid gap-6 pt-4 lg:grid-cols-12">
            <div className="kseb-primary-gradient rounded-2xl border border-white/15 p-6 text-white lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-lg font-bold text-white">
                  <History className="h-5 w-5 text-[#E8B84A]" aria-hidden="true" />
                  <span>{t.home.historyPreviewTitle}</span>
                </h3>
                <Link
                  href="/history"
                  className="inline-flex min-h-[44px] items-center text-xs font-semibold text-[#DCE6D3] hover:text-white hover:underline xl:min-h-0"
                >
                  {t.home.viewHistory} →
                </Link>
              </div>
              <div className="space-y-3">
                {milestones.slice(0, 3).map((m) => (
                  <div
                    key={m.id}
                    className="kseb-glass-surface flex items-start gap-3 rounded-xl p-3.5"
                  >
                    <span className="shrink-0 rounded-full bg-[#E8B84A] px-3 py-1 text-xs font-bold text-[#17231D]">
                      {m.year}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white">
                        {pickLocalized(
                          m as unknown as Record<string, unknown>,
                          "title",
                          lang
                        )}
                      </p>
                      <p className="text-xs text-white/80 line-clamp-2">
                        {pickLocalized(
                          m as unknown as Record<string, unknown>,
                          "description",
                          lang
                        )}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--kseb-border)] bg-[var(--kseb-surface)] p-6 shadow-xs lg:col-span-5 space-y-4">
              <h3 className="text-lg font-bold text-[#17231D]">
                {t.home.contactPreviewTitle}
              </h3>
              <div className="space-y-3 text-sm text-[#526259]">
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#176B45]" aria-hidden="true" />
                  <span>
                    {pickLocalized(
                      settings as unknown as Record<string, unknown>,
                      "address",
                      lang
                    )}
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Clock className="h-4 w-4 shrink-0 text-[#176B45]" aria-hidden="true" />
                  <span>
                    {pickLocalized(
                      settings as unknown as Record<string, unknown>,
                      "working_hours",
                      lang
                    )}
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-[#176B45]" aria-hidden="true" />
                  <div className="flex flex-wrap items-center gap-x-2">
                    {splitPhoneNumbers(settings.phone_primary).map((num, idx) => (
                      <React.Fragment key={num}>
                        {idx > 0 && <span aria-hidden="true">/</span>}
                        <a
                          href={toTelHref(num)}
                          className="inline-flex min-h-[44px] items-center font-semibold text-[#17231D] hover:underline xl:min-h-0"
                        >
                          {num}
                        </a>
                      </React.Fragment>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-[#176B45]" aria-hidden="true" />
                  <a href={`mailto:${settings.email}`} className="inline-flex min-h-[44px] items-center break-all hover:underline xl:min-h-0">
                    {settings.email}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
