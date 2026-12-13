"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2, ChevronDown, Globe, Menu, X } from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import { pickLocalized } from "@/lib/i18n/dictionary";
import { cn } from "@/lib/utils";
import type { OfficeSettings } from "@/types/cms";

export function PublicHeader({ settings }: { settings: OfficeSettings }) {
  const { lang, toggleLanguage, t, isPending } = useLanguage();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const moreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 56);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMoreOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!moreOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMoreOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [moreOpen]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  const useTransparentHeroHeader = !scrolled && !mobileOpen;

  const officeName = pickLocalized(
    settings as unknown as Record<string, unknown>,
    "office_name",
    lang
  );

  const primaryNavItems = [
    { href: "/", label: t.nav.home },
    { href: "/offers", label: t.nav.offers },
    { href: "/news", label: t.nav.news },
    { href: "/team", label: t.nav.team },
    { href: "/contact", label: t.nav.contact },
  ];

  const secondaryNavItems = [
    { href: "/about", label: t.nav.about },
    { href: "/gallery", label: t.nav.gallery },
    { href: "/history", label: t.nav.history },
  ];

  const mobileNavItems = [...primaryNavItems, ...secondaryNavItems];
  const isSecondaryActive = secondaryNavItems.some((item) =>
    pathname.startsWith(item.href)
  );

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-40 w-full transition-all duration-200",
        useTransparentHeroHeader
          ? "bg-transparent text-white"
          : "border-b border-[var(--kseb-border)]/80 bg-[var(--kseb-surface)]/95 text-[var(--kseb-text)] backdrop-blur-md shadow-2xs"
      )}
    >
      <a href="#main-content" className="skip-link">
        {t.site.skipToContent}
      </a>

      {/* Header bar sits above mobile backdrop */}
      <div className="relative z-40 mx-auto flex w-full max-w-[1440px] flex-nowrap items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-6 lg:px-8 xl:px-8 2xl:px-14">
        {/* Left: Official KSEB Logo + Office Name (never shrinks to 0px) */}
        <Link
          href="/"
          className="flex min-h-[44px] min-w-0 shrink items-center gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8B84A] focus-visible:ring-offset-2 focus-visible:ring-offset-transparent xl:shrink-0"
        >
          <div
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:h-10 sm:w-10",
              settings.logo_url
                ? "bg-white p-1 shadow-xs"
                : useTransparentHeroHeader
                ? "bg-white/20 text-white"
                : "bg-[var(--kseb-primary)] text-white"
            )}
          >
            {settings.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={settings.logo_url}
                alt={officeName}
                className="h-full w-full object-contain"
              />
            ) : (
              <Building2 className="h-5 w-5" aria-hidden="true" />
            )}
          </div>
          <span
            className={cn(
              "line-clamp-2 text-[11px] font-bold leading-tight tracking-tight sm:text-sm sm:whitespace-nowrap xl:text-[15px] 2xl:text-base",
              useTransparentHeroHeader ? "text-white" : "text-[var(--kseb-text)]"
            )}
          >
            {officeName}
          </span>
        </Link>

        {/* Center: Primary Desktop Nav (shown xl+ so tablet 768-1024px never squeezes brand/labels) */}
        <nav aria-label="Primary" className="hidden items-center gap-0.5 xl:flex 2xl:gap-1">
          {primaryNavItems.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-[40px] items-center rounded-full px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap 2xl:px-3.5 2xl:text-sm",
                  useTransparentHeroHeader
                    ? active
                      ? "border border-white/40 bg-white/15 text-white"
                      : "text-white/90 hover:bg-white/10 hover:text-white"
                    : active
                    ? "bg-[var(--kseb-primary)] text-white"
                    : "text-[var(--kseb-text)] hover:bg-[var(--kseb-success-bg)] hover:text-[var(--kseb-primary)]"
                )}
              >
                {item.label}
              </Link>
            );
          })}

          {/* Secondary Desktop Routes Dropdown (About, Gallery, History) */}
          <div className="relative" ref={moreRef}>
            <button
              type="button"
              onClick={() => setMoreOpen((prev) => !prev)}
              aria-expanded={moreOpen}
              aria-controls="desktop-more-menu"
              className={cn(
                "inline-flex min-h-[40px] items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer 2xl:px-3.5 2xl:text-sm",
                useTransparentHeroHeader
                  ? isSecondaryActive || moreOpen
                    ? "border border-white/40 bg-white/15 text-white"
                    : "text-white/90 hover:bg-white/10 hover:text-white"
                  : isSecondaryActive
                  ? "bg-[var(--kseb-primary)] text-white"
                  : "text-[var(--kseb-text)] hover:bg-[var(--kseb-success-bg)] hover:text-[var(--kseb-primary)]"
              )}
            >
              <span>{t.site.moreNavLabel}</span>
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 transition-transform",
                  moreOpen && "rotate-180"
                )}
                aria-hidden="true"
              />
            </button>

            {moreOpen && (
              <div
                id="desktop-more-menu"
                className="absolute right-0 top-full mt-2 w-56 rounded-2xl border border-[var(--kseb-border)] bg-[var(--kseb-surface)] p-1.5 text-[var(--kseb-text)] shadow-xl"
              >
                {secondaryNavItems.map((item) => {
                  const active = pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setMoreOpen(false)}
                      className={cn(
                        "flex min-h-[40px] items-center rounded-xl px-3.5 py-2 text-sm font-medium transition-colors",
                        active
                          ? "bg-[var(--kseb-primary)] text-white"
                          : "text-[var(--kseb-text)] hover:bg-[var(--kseb-bg)]"
                      )}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </nav>

        {/* Right: Language Switcher + Admin Pill + Mobile/Tablet Menu */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={toggleLanguage}
            disabled={isPending}
            aria-label={t.site.switchLanguageAria}
            className={cn(
              "inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-2.5 py-2 text-xs font-semibold transition-colors sm:px-3.5 sm:text-sm cursor-pointer whitespace-nowrap",
              useTransparentHeroHeader
                ? "border border-white/40 bg-white/10 text-white hover:bg-white/20"
                : "border border-[var(--kseb-border)] bg-[var(--kseb-bg)] text-[var(--kseb-text)] hover:border-[var(--kseb-primary)]"
            )}
          >
            <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t.site.switchLanguageLabel}</span>
          </button>

          <Link
            href="/admin/login"
            className={cn(
              "hidden min-h-[44px] items-center rounded-full px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap sm:inline-flex sm:text-sm",
              useTransparentHeroHeader
                ? "bg-white text-[var(--kseb-text)] hover:bg-[var(--kseb-sage)]"
                : "bg-[var(--kseb-text)] text-white hover:bg-[var(--kseb-primary)]"
            )}
          >
            {t.nav.adminPortal}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? t.site.menuClose : t.site.menuOpen}
            className={cn(
              "inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-xs font-semibold xl:hidden cursor-pointer whitespace-nowrap",
              useTransparentHeroHeader
                ? "bg-white text-[var(--kseb-text)]"
                : "border border-[var(--kseb-border)] bg-[var(--kseb-surface)] text-[var(--kseb-text)]"
            )}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            <span className="text-[11px] sm:text-xs">{t.site.menuLabel}</span>
          </button>
        </div>
      </div>

      {/* Mobile / Tablet navigation drawer */}
      {mobileOpen && (
        <>
          <div
            className="fixed inset-0 top-0 z-30 bg-black/40 backdrop-blur-[1px] xl:hidden"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <nav
            id="mobile-nav-drawer"
            aria-label="Mobile navigation"
            className="relative z-40 max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-[var(--kseb-border)] bg-[var(--kseb-surface)] px-4 py-3 text-[var(--kseb-text)] shadow-lg xl:hidden"
          >
            <ul className="grid gap-1 sm:grid-cols-2">
              {mobileNavItems.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "flex min-h-[44px] items-center rounded-xl px-4 py-2 text-base font-medium transition-colors",
                        active
                          ? "bg-[var(--kseb-primary)] text-white"
                          : "text-[var(--kseb-text)] hover:bg-[var(--kseb-bg)]"
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
              <li className="mt-2 border-t border-[var(--kseb-surface-muted)] pt-2 sm:col-span-2 sm:hidden">
                <Link
                  href="/admin/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] items-center rounded-xl bg-[var(--kseb-text)] px-4 py-2 text-sm font-semibold text-white"
                >
                  {t.nav.adminPortal}
                </Link>
              </li>
            </ul>
          </nav>
        </>
      )}
    </header>
  );
}
