"use client";

import React from "react";

const ERROR_PATTERN =
  /\b(fail|failed|error|invalid|cannot|only|unknown|missing|must|required|denied|rejected|exceeded)\b/i;

export function StatusBanner({ message }: { message: string | null }) {
  if (!message) return null;
  const isError = ERROR_PATTERN.test(message);

  if (isError) {
    return (
      <p
        role="alert"
        className="rounded-lg border border-[#FECDCA] bg-[#FEF3F2] p-3 text-sm font-medium text-[#B42318]"
      >
        {message}
      </p>
    );
  }

  return (
    <p
      role="status"
      aria-live="polite"
      className="rounded-lg border border-[#BFE0CE] bg-[#E6F2EC] p-3 text-sm font-medium text-[#176B45]"
    >
      {message}
    </p>
  );
}
