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
    timeZone: "Asia/Kolkata",
  }).format(date);
}

export function formatTimestampIST(isoDate: string | null | undefined): string {
  if (!isoDate) return "";
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  }).format(date);
}

/**
 * Returns today's YYYY-MM-DD date string in IST (Asia/Kolkata)
 * so SSR and client lifecycle checks match across midnight UTC boundaries.
 */
export function getTodayIST(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "Asia/Kolkata",
  }).formatToParts(new Date());
  const y = parts.find((p) => p.type === "year")?.value ?? "2026";
  const m = parts.find((p) => p.type === "month")?.value ?? "01";
  const d = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${y}-${m}-${d}`;
}

export function splitPhoneNumbers(raw: string): string[] {
  return raw
    .split("/")
    .map((p) => p.trim())
    .filter(Boolean);
}

/**
 * Strips whitespace, hyphens, and parentheses for RFC-compliant tel: URIs.
 */
export function toTelHref(phone: string): string {
  const cleaned = phone.replace(/[^\d+]/g, "");
  return `tel:${cleaned || phone.trim()}`;
}

/**
 * Allows only relative root paths (/...) or http/https URLs; blocks javascript:/data:/protocol-relative URLs.
 */
export function isSafeAssetUrl(value?: string | null): boolean {
  if (!value) return false;
  const trimmed = value.trim();
  return /^\/(?!\/)/.test(trimmed) || /^https?:\/\//i.test(trimmed);
}
