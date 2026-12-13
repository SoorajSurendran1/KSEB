"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalAppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [lang, setLang] = useState<"ml" | "en">("en");

  useEffect(() => {
    console.error("Portal error boundary caught:", error);
    if (document.documentElement.lang === "ml") {
      setLang("ml");
    }
  }, [error]);

  const isMl = lang === "ml";

  return (
    <div className="kseb-subtle-gradient flex min-h-screen flex-col items-center justify-center px-4 py-16 text-center">
      <div className="max-w-md space-y-6 rounded-3xl border border-[#FECDCA] bg-white p-8 shadow-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FEF3F2] text-[#B42318]">
          <AlertTriangle className="h-8 w-8" aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-[#B42318]">
            KSEB Portal • {isMl ? "താൽക്കാലിക തടസ്സം" : "Unexpected Error"}
          </p>
          <h1
            lang={isMl ? "ml" : "en"}
            className="text-2xl font-extrabold tracking-tight text-[#17231D]"
          >
            {isMl ? "സേവനത്തിൽ താൽക്കാലിക തടസ്സം" : "Something went wrong"}
          </h1>
          <p
            lang={isMl ? "ml" : "en"}
            className="text-sm leading-relaxed text-[#526259]"
          >
            {isMl
              ? "ദയവായി വീണ്ടും ശ്രമിക്കുക. അടിയന്തര സഹായത്തിന് 1912-ൽ ബന്ധപ്പെടുക."
              : "Please try again. For urgent electricity support, call 1912."}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#176B45] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#125637] cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>{isMl ? "വീണ്ടും ശ്രമിക്കുക" : "Try Again"}</span>
          </button>
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#D7E0D9] bg-[#F7F9F7] px-5 py-2 text-sm font-semibold text-[#17231D] hover:bg-[#DCE6D3]"
          >
            <span>{isMl ? "ഹോം" : "Home"}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
