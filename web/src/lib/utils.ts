import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(
  isoDate: string | null | undefined,
  lang: "ml" | "en" = "ml"
): string {
  if (!isoDate) return "";
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat(lang === "ml" ? "ml-IN" : "en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

export function splitPhoneNumbers(raw: string): string[] {
  return raw
    .split("/")
    .map((p) => p.trim())
    .filter(Boolean);
}
