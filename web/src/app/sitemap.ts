import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") ||
    "https://portal.example.kseb.in";
  const now = new Date();

  return [
    "",
    "/offers",
    "/news",
    "/team",
    "/about",
    "/gallery",
    "/history",
    "/contact",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: now,
    changeFrequency: route === "/news" || route === "/offers" ? "daily" : "weekly",
    priority: route === "" ? 1.0 : 0.8,
  }));
}
