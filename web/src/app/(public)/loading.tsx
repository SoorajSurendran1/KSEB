import React from "react";

export default function PublicLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading page content"
      className="min-h-screen bg-[#F7F9F7]"
    >
      {/* Matching Banner Skeleton */}
      <div className="kseb-primary-gradient w-full px-4 pt-24 pb-12 sm:px-8 sm:pt-28 lg:px-12 lg:pt-32 xl:px-16">
        <div className="max-w-3xl space-y-3">
          <div className="h-9 w-2/3 animate-pulse rounded-xl bg-white/20 sm:h-12" />
          <div className="h-4 w-1/2 animate-pulse rounded-lg bg-white/15" />
        </div>
      </div>

      {/* Content Cards Skeleton */}
      <div className="w-full px-4 py-10 sm:px-8 lg:px-12 xl:px-16">
        <div className="grid gap-5 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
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
      <span className="sr-only">Loading...</span>
    </div>
  );
}
