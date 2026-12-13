import React from "react";

export default function AdminLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="ലോഡ് ചെയ്യുന്നു... / Loading admin view"
      className="space-y-6"
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-24 animate-pulse rounded-2xl border border-[#D7E0D9] bg-white p-5"
          />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-2xl border border-[#D7E0D9] bg-white p-6" />
      <span className="sr-only">ലോഡ് ചെയ്യുന്നു... / Loading...</span>
    </div>
  );
}
