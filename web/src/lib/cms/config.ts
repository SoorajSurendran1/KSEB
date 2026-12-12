export interface CmsConfig {
  directusUrl: string | null;
  staticToken: string | null;
  useDevFallback: boolean;
}

export function getCmsConfig(): CmsConfig {
  const directusUrl = process.env.DIRECTUS_URL?.trim() || null;
  const staticToken = process.env.DIRECTUS_STATIC_TOKEN?.trim() || null;
  const isProd = process.env.NODE_ENV === "production";
  const forceDemo = process.env.CMS_DEMO_MODE === "true";

  // In production, never silently fall back to dev seed unless explicitly enabled
  const useDevFallback = !directusUrl && (!isProd || forceDemo);

  return {
    directusUrl: directusUrl ? directusUrl.replace(/\/+$/, "") : null,
    staticToken,
    useDevFallback,
  };
}
