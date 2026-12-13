import { revalidatePath } from "next/cache";

const ENTITY_PATHS: Record<string, string[]> = {
  announcements: ["/", "/news"],
  announcement: ["/", "/news"],
  offers: ["/", "/offers"],
  offer: ["/", "/offers"],
  employees: ["/", "/team"],
  employee: ["/", "/team"],
  media_assets: ["/", "/gallery", "/about"],
  media_asset: ["/", "/gallery", "/about"],
  videos: ["/", "/gallery"],
  video: ["/", "/gallery"],
  history_milestones: ["/", "/history"],
  history_milestone: ["/", "/history"],
  pages: ["/", "/about"],
  page: ["/", "/about"],
  office_settings: ["/", "/contact", "/about", "/offers", "/news", "/team", "/gallery", "/history"],
};

/**
 * Invalidates cached public and admin pages immediately after CMS mutations or approvals.
 */
export function revalidatePortalPaths(entityOrCollection?: string) {
  try {
    revalidatePath("/", "layout");
    const targets = entityOrCollection ? ENTITY_PATHS[entityOrCollection] ?? ["/"] : ["/"];
    for (const p of targets) {
      revalidatePath(p);
    }
    revalidatePath("/admin/dashboard");
  } catch {
    // Ignore outside Next.js request lifecycle (e.g., CLI unit tests)
  }
}
