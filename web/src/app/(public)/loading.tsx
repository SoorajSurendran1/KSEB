import React from "react";

export default function PublicLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="ലോഡ് ചെയ്യുന്നു... / Loading page content"
      className="min-h-screen bg-[#F7F9F7]"
    >
      {/* Matching S-Curve Banner Skeleton */}
      <div className="kseb-primary-gradient relative w-full overflow-hidden pt-20 sm:pt-28 lg:pt-32">
        <div className="mx-auto max-w-[1440px] px-4 pb-6 sm:px-8 sm:pb-8 lg:px-12 lg:pb-10 xl:px-16">
          <div className="max-w-3xl space-y-3">
            <div className="h-6 w-36 animate-pulse rounded-full bg-white/15" />
            <div className="h-9 w-2/3 animate-pulse rounded-xl bg-white/20 sm:h-12" />
            <div className="h-4 w-1/2 animate-pulse rounded-lg bg-white/15" />
          </div>
        </div>
        <div className="w-full overflow-hidden leading-none" aria-hidden="true">
          <svg
            viewBox="0 0 1440 56"
            preserveAspectRatio="none"
            className="block h-7 w-full sm:h-12"
          >
            <path
              d="M 0 56 C 0 32, 32 28, 96 28 L 1344 28 C 1408 28, 1440 24, 1440 0 L 1440 56 Z"
              fill="#F7F9F7"
            />
          </svg>
        </div>
      </div>

      {/* Content Cards Skeleton */}
      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-8 sm:py-10 lg:px-12 xl:px-16">
        <div className="grid gap-6 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="space-y-3 rounded-2xl border border-[#D7E0D9] bg-white p-6 shadow-xs"
            >
              <div className="h-5 w-24 animate-pulse rounded-full bg-[#DCE6D3]" />
              <div className="h-6 w-4/5 animate-pulse rounded-lg bg-[#EEF2EE]" />
              <div className="h-4 w-full animate-pulse rounded-lg bg-[#EEF2EE]" />
              <div className="h-4 w-2/3 animate-pulse rounded-lg bg-[#EEF2EE]" />
            </div>
          ))}
        </div>
      </div>
      <span className="sr-only">ലോഡ് ചെയ്യുന്നു... / Loading...</span>
    </div>
  );
}
