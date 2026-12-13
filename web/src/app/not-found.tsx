import React from "react";
import Link from "next/link";
import { ArrowLeft, Compass, Phone } from "lucide-react";
import { getServerLanguage } from "@/lib/i18n/server";

export default async function NotFound() {
  const lang = await getServerLanguage();
  const isMl = lang === "ml";

  return (
    <div className="kseb-subtle-gradient flex min-h-screen flex-col items-center justify-center px-4 py-16 text-center">
      <div className="max-w-md space-y-6 rounded-3xl border border-[#D7E0D9] bg-white p-8 shadow-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E6F2EC] text-[#176B45]">
          <Compass className="h-8 w-8" aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-[#176B45]">
            404 • KSEB Kumbazha
          </p>
          <h1
            lang={isMl ? "ml" : "en"}
            className="text-2xl font-extrabold tracking-tight text-[#17231D]"
          >
            {isMl ? "പേജ് കണ്ടെത്താനായില്ല" : "Page Not Found"}
          </h1>
          <p
            lang={isMl ? "ml" : "en"}
            className="text-sm leading-relaxed text-[#526259]"
          >
            {isMl
              ? "നിങ്ങൾ തിരയുന്ന പേജ് നീക്കം ചെയ്തിരിക്കാം അല്ലെങ്കിൽ വിലാസം തെറ്റായിരിക്കാം."
              : "The requested page could not be found or may have been moved."}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#176B45] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#125637]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{isMl ? "ഹോം പേജിലേക്ക്" : "Back to Home"}</span>
          </Link>
          <a
            href="tel:1912"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#D7E0D9] bg-[#F7F9F7] px-5 py-2 text-sm font-semibold text-[#17231D] hover:bg-[#DCE6D3]"
          >
            <Phone className="h-4 w-4 text-[#176B45]" aria-hidden="true" />
            <span>1912</span>
          </a>
        </div>
      </div>
    </div>
  );
}
