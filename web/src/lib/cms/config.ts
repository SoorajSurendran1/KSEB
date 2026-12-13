export interface CmsConfig {
  directusUrl: string | null;
  publicDirectusUrl: string | null;
  staticToken: string | null;
  useDevFallback: boolean;
}

export function getCmsConfig(): CmsConfig {
  const directusUrl = process.env.DIRECTUS_URL?.trim() || null;
  const publicDirectusUrl =
    process.env.NEXT_PUBLIC_DIRECTUS_URL?.trim() ||
    process.env.DIRECTUS_PUBLIC_URL?.trim() ||
    directusUrl;
  const staticToken = process.env.DIRECTUS_STATIC_TOKEN?.trim() || null;
  const demoSetting = process.env.CMS_DEMO_MODE?.trim().toLowerCase();

  // Use Directus whenever DIRECTUS_URL is configured; otherwise enable built-in
  // showcase data unless CMS_DEMO_MODE is explicitly set to "false".
  const useDevFallback = !directusUrl && demoSetting !== "false";

  return {
    directusUrl: directusUrl ? directusUrl.replace(/\/+$/, "") : null,
    publicDirectusUrl: publicDirectusUrl ? publicDirectusUrl.replace(/\/+$/, "") : null,
    staticToken,
    useDevFallback,
  };
}
