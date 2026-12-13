"use client";

import React from "react";

export type FeedbackState = {
  text: string;
  kind: "success" | "error";
} | null;

export function StatusBanner({ message }: { message: FeedbackState }) {
  if (!message) return null;

  if (message.kind === "error") {
    return (
      <p
        role="alert"
        className="rounded-lg border border-[#FECDCA] bg-[#FEF3F2] p-3 text-sm font-medium text-[#B42318]"
      >
        {message.text}
      </p>
    );
  }

  return (
    <p
      role="status"
      aria-live="polite"
      className="rounded-lg border border-[#BFE0CE] bg-[#E6F2EC] p-3 text-sm font-medium text-[#176B45]"
    >
      {message.text}
    </p>
  );
}
