"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";

export function NavigationLoader() {
  const { t } = useLanguage();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [navigating, setNavigating] = useState(false);
  const [showPill, setShowPill] = useState(false);
  const pillTimerRef = useRef<number | null>(null);
  const safetyTimerRef = useRef<number | null>(null);

  const clearTimers = () => {
    if (pillTimerRef.current !== null) {
      window.clearTimeout(pillTimerRef.current);
      pillTimerRef.current = null;
    }
    if (safetyTimerRef.current !== null) {
      window.clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
  };

  // Complete navigation when URL changes
  useEffect(() => {
    clearTimers();
    setNavigating(false);
    setShowPill(false);
  }, [pathname, searchParams]);

  // Intercept internal link clicks for instant feedback
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }

      const target = e.target as HTMLElement | null;
      const anchor = target?.closest("a");
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      if (
        !href ||
        href.startsWith("#") ||
        href.startsWith("tel:") ||
        href.startsWith("mailto:") ||
        anchor.target === "_blank" ||
        anchor.hasAttribute("download")
      ) {
        return;
      }

      try {
        const nextUrl = new URL(href, window.location.href);
        if (nextUrl.origin !== window.location.origin) return;
        const currentFull = window.location.pathname + window.location.search;
        const nextFull = nextUrl.pathname + nextUrl.search;
        if (nextFull === currentFull) return;

        clearTimers();
        setNavigating(true);
        // Show floating status pill only if API/SSR takes > 220ms
        pillTimerRef.current = window.setTimeout(() => setShowPill(true), 220);
        // Safety reset after 10s in case navigation is aborted
        safetyTimerRef.current = window.setTimeout(() => {
          setNavigating(false);
          setShowPill(false);
        }, 10000);
      } catch {
        // Ignore malformed URLs
      }
    };

    document.addEventListener("click", handleClick, true);
    return () => {
      document.removeEventListener("click", handleClick, true);
      clearTimers();
    };
  }, []);

  if (!navigating) return null;

  return (
    <>
      {/* Top Progress Bar */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 z-[90] h-1 overflow-hidden bg-[var(--kseb-primary)]/25"
      >
        <div className="h-full w-2/3 animate-pulse bg-[#E8B84A] transition-transform duration-300" />
      </div>

      {/* Delayed Status Pill for slower API/SSR switches */}
      {showPill && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[90] flex items-center gap-2.5 rounded-full border border-white/20 bg-[#063023]/95 px-4 py-2.5 text-xs font-semibold text-white shadow-xl backdrop-blur-md whitespace-nowrap sm:left-auto sm:right-5 sm:translate-x-0"
        >
          <Loader2
            className="h-4 w-4 animate-spin text-[#E8B84A]"
            aria-hidden="true"
          />
          <span>{t.common.loading}</span>
        </div>
      )}
    </>
  );
}
