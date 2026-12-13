import { randomUUID } from "crypto";
import { getTodayIST } from "@/lib/utils";
import { getCmsConfig } from "./config";
import {
  devActivityLogs,
  devAnnouncements,
  devApprovalRequests,
  devDepartments,
  devDesignations,
  devEmployees,
  devFaqs,
  devGalleryCategories,
  devHistoryMilestones,
  devMediaAssets,
  devOffers,
  devOfficeSettings,
  devPages,
  devUsers,
  devVideos,
} from "./dev-seed";
import type {
  ActivityLog,
  AdminUser,
  Announcement,
  ApprovalRequest,
  ContentStatus,
  DashboardStats,
  Department,
  Employee,
  FaqItem,
  GalleryCategory,
  HistoryMilestone,
  MediaAsset,
  Offer,
  OfferLifecycle,
  OfficeSettings,
  PageContent,
  StaffDesignation,
  UserRole,
  VideoItem,
} from "@/types/cms";

interface DevStore {
  settings: OfficeSettings;
  pages: PageContent[];
  announcements: Announcement[];
  offers: Offer[];
  departments: Department[];
  designations: StaffDesignation[];
  employees: Employee[];
  galleryCategories: GalleryCategory[];
  mediaAssets: MediaAsset[];
  videos: VideoItem[];
  historyMilestones: HistoryMilestone[];
  faqs: FaqItem[];
  users: AdminUser[];
  approvalRequests: ApprovalRequest[];
  activityLogs: ActivityLog[];
}

declare global {
  var __ksebDevStore: DevStore | undefined;
}

function getDevStore(): DevStore {
  if (!globalThis.__ksebDevStore) {
    globalThis.__ksebDevStore = {
      settings: structuredClone(devOfficeSettings),
      pages: structuredClone(devPages),
      announcements: structuredClone(devAnnouncements),
      offers: structuredClone(devOffers),
      departments: structuredClone(devDepartments),
      designations: structuredClone(devDesignations),
      employees: structuredClone(devEmployees),
      galleryCategories: structuredClone(devGalleryCategories),
      mediaAssets: structuredClone(devMediaAssets),
      videos: structuredClone(devVideos),
      historyMilestones: structuredClone(devHistoryMilestones),
      faqs: structuredClone(devFaqs),
      users: structuredClone(devUsers),
      approvalRequests: structuredClone(devApprovalRequests),
      activityLogs: structuredClone(devActivityLogs),
    };
  }
  return globalThis.__ksebDevStore;
}

async function directusRequest<T>(
  path: string,
  options: RequestInit & { revalidate?: number } = {}
): Promise<T> {
  const { directusUrl, staticToken } = getCmsConfig();
  if (!directusUrl) {
    throw new Error("DIRECTUS_URL is not configured");
  }

  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");
  if (staticToken) {
    headers.set("Authorization", `Bearer ${staticToken}`);
  }

  const { revalidate, ...fetchInit } = options;
  const res = await fetch(`${directusUrl}${path}`, {
    ...fetchInit,
    headers,
    ...(revalidate !== undefined
      ? { next: { revalidate } }
      : { cache: "no-store" }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Directus API error ${res.status}: ${body}`);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  const text = await res.text();
  if (!text) {
    return undefined as T;
  }
  const json = JSON.parse(text) as { data: T };
  return json.data;
}

export function getOfferLifecycle(offer: Pick<Offer, "start_date" | "expiry_date">): OfferLifecycle {
  const today = getTodayIST();
  if (offer.expiry_date < today) return "expired";
  if (offer.start_date > today) return "upcoming";
  return "active";
}

// ============================================================
// PUBLIC READ OPERATIONS
// ============================================================

export async function getOfficeSettings(): Promise<OfficeSettings> {
  const cfg = getCmsConfig();
  if (cfg.useDevFallback) {
    return getDevStore().settings;
  }
  const result = await directusRequest<OfficeSettings | OfficeSettings[]>(
    "/items/office_settings",
    { revalidate: 120 }
  );
  const row = Array.isArray(result) ? result[0] : result;
  return row ?? devOfficeSettings;
}

export async function getPageBySlug(slug: string): Promise<PageContent | null> {
  const cfg = getCmsConfig();
  if (cfg.useDevFallback) {
    return (
      getDevStore().pages.find(
        (p) => p.slug === slug && p.status === "published"
      ) ?? null
    );
  }
  const items = await directusRequest<PageContent[]>(
    `/items/pages?filter[slug][_eq]=${encodeURIComponent(slug)}&filter[status][_eq]=published&limit=1`,
    { revalidate: 120 }
  );
  return items[0] ?? null;
}

export async function getPublishedAnnouncements(): Promise<Announcement[]> {
  const cfg = getCmsConfig();
  const now = new Date().toISOString();
  if (cfg.useDevFallback) {
    return getDevStore()
      .announcements.filter(
        (a) =>
          a.status === "published" &&
          (!a.scheduled_for || a.scheduled_for <= now) &&
          (!a.expires_at || a.expires_at > now)
      )
      .sort((a, b) =>
        (b.published_at ?? b.updated_at).localeCompare(
          a.published_at ?? a.updated_at
        )
      );
  }
  const items = await directusRequest<Announcement[]>(
    `/items/announcements?filter[status][_eq]=published&filter[deleted_at][_null]=true&sort=-published_at&limit=500`,
    { revalidate: 60 }
  );
  return items.filter(
    (a) =>
      (!a.scheduled_for || a.scheduled_for <= now) &&
      (!a.expires_at || a.expires_at > now)
  );
}

export async function getPublishedOffers(): Promise<Offer[]> {
  const cfg = getCmsConfig();
  if (cfg.useDevFallback) {
    return getDevStore()
      .offers.filter((o) => o.status === "published" || o.status === "archived")
      .sort((a, b) => b.start_date.localeCompare(a.start_date));
  }
  return directusRequest<Offer[]>(
    `/items/offers?filter[status][_in]=published,archived&filter[deleted_at][_null]=true&sort=-start_date&limit=500`,
    { revalidate: 60 }
  );
}

export async function getPublishedEmployees(): Promise<Employee[]> {
  const cfg = getCmsConfig();
  if (cfg.useDevFallback) {
    return getDevStore()
      .employees.filter((e) => e.status === "published" && !e.is_archived)
      .sort(
        (a, b) =>
          a.hierarchy_level - b.hierarchy_level ||
          a.display_order - b.display_order
      );
  }
  return directusRequest<Employee[]>(
    `/items/employees?filter[status][_eq]=published&filter[is_archived][_eq]=false&filter[deleted_at][_null]=true&sort=hierarchy_level,display_order&limit=500`,
    { revalidate: 120 }
  );
}

export async function getGalleryCategories(): Promise<GalleryCategory[]> {
  const cfg = getCmsConfig();
  if (cfg.useDevFallback) {
    return [...getDevStore().galleryCategories].sort(
      (a, b) => a.sort_order - b.sort_order
    );
  }
  return directusRequest<GalleryCategory[]>(
    `/items/gallery_categories?sort=sort_order&limit=200`,
    { revalidate: 300 }
  );
}

export async function getPublishedMediaAssets(): Promise<MediaAsset[]> {
  const cfg = getCmsConfig();
  if (cfg.useDevFallback) {
    return getDevStore()
      .mediaAssets.filter((m) => m.status === "published" && !m.deleted_at)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  }
  return directusRequest<MediaAsset[]>(
    `/items/media_assets?filter[status][_eq]=published&filter[deleted_at][_null]=true&sort=-created_at&limit=500`,
    { revalidate: 120 }
  );
}

export async function getPublishedVideos(): Promise<VideoItem[]> {
  const cfg = getCmsConfig();
  if (cfg.useDevFallback) {
    return getDevStore()
      .videos.filter((v) => v.status === "published" && !v.deleted_at)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  }
  return directusRequest<VideoItem[]>(
    `/items/videos?filter[status][_eq]=published&filter[deleted_at][_null]=true&sort=-created_at&limit=500`,
    { revalidate: 120 }
  );
}

export async function getPublishedHistory(): Promise<HistoryMilestone[]> {
  const cfg = getCmsConfig();
  if (cfg.useDevFallback) {
    return getDevStore()
      .historyMilestones.filter((h) => h.status === "published")
      .sort((a, b) => a.year - b.year || a.sort_order - b.sort_order);
  }
  return directusRequest<HistoryMilestone[]>(
    `/items/history_milestones?filter[status][_eq]=published&sort=year,sort_order&limit=500`,
    { revalidate: 300 }
  );
}

export async function getFaqs(): Promise<FaqItem[]> {
  const cfg = getCmsConfig();
  if (cfg.useDevFallback) {
    return [...getDevStore().faqs].sort((a, b) => a.sort_order - b.sort_order);
  }
  return directusRequest<FaqItem[]>(`/items/faqs?sort=sort_order&limit=200`, {
    revalidate: 300,
  });
}

// ============================================================
// ADMIN READ & WRITE OPERATIONS
// ============================================================

export async function getAdminDashboardStats(): Promise<DashboardStats> {
  const cfg = getCmsConfig();
  if (cfg.useDevFallback) {
    const store = getDevStore();
    return {
      totalAnnouncements: store.announcements.length,
      activeOffers: store.offers.filter(
        (o) => o.status === "published" && getOfferLifecycle(o) === "active"
      ).length,
      totalEmployees: store.employees.filter((e) => !e.is_archived).length,
      galleryImages: store.mediaAssets.filter((m) => !m.deleted_at).length,
      totalVideos: store.videos.filter((v) => !v.deleted_at).length,
      pendingApprovals: store.approvalRequests.filter(
        (r) => r.status === "pending"
      ).length,
    };
  }
  const [announcements, offers, employees, media, videos, approvals] =
    await Promise.all([
      directusRequest<Announcement[]>("/items/announcements?filter[deleted_at][_null]=true&limit=500"),
      directusRequest<Offer[]>("/items/offers?filter[deleted_at][_null]=true&limit=500"),
      directusRequest<Employee[]>("/items/employees?filter[is_archived][_eq]=false&filter[deleted_at][_null]=true&limit=500"),
      directusRequest<MediaAsset[]>("/items/media_assets?filter[deleted_at][_null]=true&limit=500"),
      directusRequest<VideoItem[]>("/items/videos?filter[deleted_at][_null]=true&limit=500"),
      directusRequest<ApprovalRequest[]>("/items/approval_requests?filter[status][_eq]=pending&limit=500"),
    ]);
  return {
    totalAnnouncements: announcements.length,
    activeOffers: offers.filter(
      (o) => o.status === "published" && getOfferLifecycle(o) === "active"
    ).length,
    totalEmployees: employees.length,
    galleryImages: media.length,
    totalVideos: videos.length,
    pendingApprovals: approvals.length,
  };
}

export async function getPendingApprovalsCountForRole(
  role: UserRole
): Promise<number> {
  const cfg = getCmsConfig();
  const requests = cfg.useDevFallback
    ? getDevStore().approvalRequests.filter((r) => r.status === "pending")
    : await directusRequest<ApprovalRequest[]>(
        "/items/approval_requests?filter[status][_eq]=pending&limit=500"
      );

  if (role === "MEDIA_MANAGER") {
    return requests.filter(
      (r) => r.entity_type === "media_asset" || r.entity_type === "video"
    ).length;
  }
  return requests.length;
}

export async function getAllAnnouncementsAdmin(): Promise<Announcement[]> {
  const cfg = getCmsConfig();
  if (cfg.useDevFallback) {
    return [...getDevStore().announcements].sort((a, b) =>
      b.updated_at.localeCompare(a.updated_at)
    );
  }
  return directusRequest<Announcement[]>(
    "/items/announcements?filter[deleted_at][_null]=true&sort=-updated_at&limit=500"
  );
}

export async function getAllOffersAdmin(): Promise<Offer[]> {
  const cfg = getCmsConfig();
  if (cfg.useDevFallback) {
    return [...getDevStore().offers].sort((a, b) =>
      b.updated_at.localeCompare(a.updated_at)
    );
  }
  return directusRequest<Offer[]>(
    "/items/offers?filter[deleted_at][_null]=true&sort=-updated_at&limit=500"
  );
}

export async function getAllEmployeesAdmin(): Promise<Employee[]> {
  const cfg = getCmsConfig();
  if (cfg.useDevFallback) {
    return [...getDevStore().employees].sort(
      (a, b) =>
        Number(a.is_archived) - Number(b.is_archived) ||
        a.hierarchy_level - b.hierarchy_level ||
        a.display_order - b.display_order
    );
  }
  return directusRequest<Employee[]>(
    "/items/employees?filter[deleted_at][_null]=true&sort=is_archived,hierarchy_level,display_order&limit=500"
  );
}

export async function getDepartmentsAndDesignations(): Promise<{
  departments: Department[];
  designations: StaffDesignation[];
}> {
  const cfg = getCmsConfig();
  if (cfg.useDevFallback) {
    const store = getDevStore();
    return {
      departments: [...store.departments].sort((a, b) => a.sort_order - b.sort_order),
      designations: [...store.designations].sort(
        (a, b) => a.hierarchy_level - b.hierarchy_level
      ),
    };
  }
  const [departments, designations] = await Promise.all([
    directusRequest<Department[]>("/items/departments?sort=sort_order&limit=200"),
    directusRequest<StaffDesignation[]>("/items/staff_designations?sort=hierarchy_level&limit=200"),
  ]);
  return { departments, designations };
}

export async function getAllMediaAdmin(): Promise<MediaAsset[]> {
  const cfg = getCmsConfig();
  if (cfg.useDevFallback) {
    return [...getDevStore().mediaAssets].sort((a, b) =>
      b.created_at.localeCompare(a.created_at)
    );
  }
  return directusRequest<MediaAsset[]>("/items/media_assets?filter[deleted_at][_null]=true&sort=-created_at&limit=500");
}

export async function getAllVideosAdmin(): Promise<VideoItem[]> {
  const cfg = getCmsConfig();
  if (cfg.useDevFallback) {
    return [...getDevStore().videos].sort((a, b) =>
      b.created_at.localeCompare(a.created_at)
    );
  }
  return directusRequest<VideoItem[]>("/items/videos?filter[deleted_at][_null]=true&sort=-created_at&limit=500");
}

export async function getAllHistoryAdmin(): Promise<HistoryMilestone[]> {
  const cfg = getCmsConfig();
  if (cfg.useDevFallback) {
    return [...getDevStore().historyMilestones].sort(
      (a, b) => a.year - b.year || a.sort_order - b.sort_order
    );
  }
  return directusRequest<HistoryMilestone[]>(
    "/items/history_milestones?sort=year,sort_order&limit=500"
  );
}

export async function getAllPagesAdmin(): Promise<PageContent[]> {
  const cfg = getCmsConfig();
  if (cfg.useDevFallback) {
    return [...getDevStore().pages];
  }
  return directusRequest<PageContent[]>("/items/pages?limit=200");
}

export async function getAllUsersAdmin(): Promise<AdminUser[]> {
  const cfg = getCmsConfig();
  if (cfg.useDevFallback) {
    return [...getDevStore().users];
  }
  return directusRequest<AdminUser[]>("/items/portal_users?sort=-created_at&limit=500");
}

export async function getApprovalRequestsAdmin(): Promise<ApprovalRequest[]> {
  const cfg = getCmsConfig();
  if (cfg.useDevFallback) {
    return [...getDevStore().approvalRequests].sort((a, b) =>
      b.created_at.localeCompare(a.created_at)
    );
  }
  return directusRequest<ApprovalRequest[]>(
    "/items/approval_requests?sort=-created_at&limit=500"
  );
}

export async function getActivityLogsAdmin(): Promise<ActivityLog[]> {
  const cfg = getCmsConfig();
  if (cfg.useDevFallback) {
    return [...getDevStore().activityLogs].sort((a, b) =>
      b.created_at.localeCompare(a.created_at)
    );
  }
  return directusRequest<ActivityLog[]>(
    "/items/activity_logs?sort=-created_at&limit=200"
  );
}

export async function recordActivityLog(entry: {
  actor_id: string;
  actor_name: string;
  actor_role: UserRole;
  action: string;
  entity_type: string;
  entity_id: string;
  summary: string;
  ip_address: string;
}): Promise<void> {
  const cfg = getCmsConfig();
  const payload: ActivityLog = {
    id: randomUUID(),
    ...entry,
    created_at: new Date().toISOString(),
  };

  if (cfg.useDevFallback) {
    getDevStore().activityLogs.unshift(payload);
    return;
  }

  await directusRequest("/items/activity_logs", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function createOrUpdateEntity<T extends { id: string }>(
  collection:
    | "announcements"
    | "offers"
    | "employees"
    | "media_assets"
    | "videos"
    | "history_milestones"
    | "pages"
    | "portal_users"
    | "approval_requests",
  data: Partial<T> & { id?: string }
): Promise<T> {
  const cfg = getCmsConfig();
  const now = new Date().toISOString();

  if (cfg.useDevFallback) {
    const store = getDevStore();
    const map: Record<string, unknown[]> = {
      announcements: store.announcements,
      offers: store.offers,
      employees: store.employees,
      media_assets: store.mediaAssets,
      videos: store.videos,
      history_milestones: store.historyMilestones,
      pages: store.pages,
      portal_users: store.users,
      approval_requests: store.approvalRequests,
    };
    const list = map[collection] as Array<Record<string, unknown>>;
    if (data.id) {
      const idx = list.findIndex((item) => item.id === data.id);
      if (idx >= 0) {
        list[idx] = { ...list[idx], ...data, updated_at: now };
        return list[idx] as T;
      }
    }
    const created = {
      ...data,
      id: data.id || randomUUID(),
      created_at: now,
      updated_at: now,
    };
    list.unshift(created);
    return created as unknown as T;
  }

  if (data.id) {
    return directusRequest<T>(`/items/${collection}/${data.id}`, {
      method: "PATCH",
      body: JSON.stringify({ ...data, updated_at: now }),
    });
  }

  return directusRequest<T>(`/items/${collection}`, {
    method: "POST",
    body: JSON.stringify({ ...data, id: randomUUID() }),
  });
}

export async function deleteEntity(
  collection:
    | "announcements"
    | "offers"
    | "employees"
    | "media_assets"
    | "videos"
    | "history_milestones",
  id: string
): Promise<void> {
  const cfg = getCmsConfig();
  if (cfg.useDevFallback) {
    const store = getDevStore();
    if (collection === "media_assets") {
      const item = store.mediaAssets.find((m) => m.id === id);
      if (item) item.deleted_at = new Date().toISOString();
      return;
    }
    if (collection === "videos") {
      const item = store.videos.find((v) => v.id === id);
      if (item) item.deleted_at = new Date().toISOString();
      return;
    }
    const map: Record<string, Array<{ id: string }>> = {
      announcements: store.announcements,
      offers: store.offers,
      employees: store.employees,
      history_milestones: store.historyMilestones,
    };
    const list = map[collection];
    if (!list) return;
    const idx = list.findIndex((x) => x.id === id);
    if (idx >= 0) list.splice(idx, 1);
    return;
  }

  if (collection === "media_assets" || collection === "videos") {
    await directusRequest(`/items/${collection}/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ deleted_at: new Date().toISOString() }),
    });
    return;
  }

  await directusRequest(`/items/${collection}/${id}`, { method: "DELETE" });
}

export async function updateOfficeSettings(
  patch: Partial<OfficeSettings>
): Promise<OfficeSettings> {
  const cfg = getCmsConfig();
  const now = new Date().toISOString();
  if (cfg.useDevFallback) {
    const store = getDevStore();
    store.settings = { ...store.settings, ...patch, updated_at: now };
    return store.settings;
  }
  const existing = await directusRequest<OfficeSettings | OfficeSettings[]>(
    "/items/office_settings"
  );
  const targetId = Array.isArray(existing) ? existing[0]?.id : existing?.id;
  if (!targetId) {
    return directusRequest<OfficeSettings>("/items/office_settings", {
      method: "POST",
      body: JSON.stringify({ id: randomUUID(), ...patch, updated_at: now }),
    });
  }
  return directusRequest<OfficeSettings>(`/items/office_settings/${targetId}`, {
    method: "PATCH",
    body: JSON.stringify({ ...patch, updated_at: now }),
  });
}

export async function submitForApproval(params: {
  entity_type: ApprovalRequest["entity_type"];
  entity_id: string;
  entity_title: string;
  requested_by: string;
  requested_by_name: string;
}): Promise<ApprovalRequest> {
  const collectionMap: Record<ApprovalRequest["entity_type"], string> = {
    announcement: "announcements",
    offer: "offers",
    employee: "employees",
    media_asset: "media_assets",
    video: "videos",
    history_milestone: "history_milestones",
    page: "pages",
  };
  const col = collectionMap[params.entity_type] as
    | "announcements"
    | "offers"
    | "employees"
    | "media_assets"
    | "videos"
    | "history_milestones"
    | "pages";

  await createOrUpdateEntity(col, {
    id: params.entity_id,
    status: "pending_approval" as ContentStatus,
  } as Record<string, unknown> & { id: string });

  const cfg = getCmsConfig();
  const existingPending = cfg.useDevFallback
    ? getDevStore().approvalRequests.find(
        (r) =>
          r.status === "pending" &&
          r.entity_type === params.entity_type &&
          r.entity_id === params.entity_id
      )
    : (
        await directusRequest<ApprovalRequest[]>(
          `/items/approval_requests?filter[status][_eq]=pending&filter[entity_type][_eq]=${encodeURIComponent(
            params.entity_type
          )}&filter[entity_id][_eq]=${encodeURIComponent(params.entity_id)}&limit=1`
        ).catch(() => [])
      )[0];

  if (existingPending) {
    return createOrUpdateEntity<ApprovalRequest>("approval_requests", {
      id: existingPending.id,
      entity_title: params.entity_title,
      requested_by: params.requested_by,
      requested_by_name: params.requested_by_name,
    });
  }

  return createOrUpdateEntity<ApprovalRequest>("approval_requests", {
    entity_type: params.entity_type,
    entity_id: params.entity_id,
    entity_title: params.entity_title,
    requested_by: params.requested_by,
    requested_by_name: params.requested_by_name,
    reviewed_by: null,
    reviewed_by_name: null,
    status: "pending",
    review_notes: null,
    reviewed_at: null,
  });
}

export async function reviewApprovalRequest(params: {
  approval_id: string;
  decision: "approved" | "rejected";
  reviewer_id: string;
  reviewer_name: string;
  review_notes?: string;
}): Promise<ApprovalRequest | null> {
  const cfg = getCmsConfig();
  const req = cfg.useDevFallback
    ? getDevStore().approvalRequests.find((r) => r.id === params.approval_id) ?? null
    : await directusRequest<ApprovalRequest>(
        `/items/approval_requests/${encodeURIComponent(params.approval_id)}`
      ).catch(() => null);
  if (!req) return null;

  const updated = await createOrUpdateEntity<ApprovalRequest>(
    "approval_requests",
    {
      id: req.id,
      status: params.decision,
      reviewed_by: params.reviewer_id,
      reviewed_by_name: params.reviewer_name,
      review_notes: params.review_notes ?? null,
      reviewed_at: new Date().toISOString(),
    }
  );

  const collectionMap: Record<ApprovalRequest["entity_type"], string> = {
    announcement: "announcements",
    offer: "offers",
    employee: "employees",
    media_asset: "media_assets",
    video: "videos",
    history_milestone: "history_milestones",
    page: "pages",
  };
  const col = collectionMap[req.entity_type] as
    | "announcements"
    | "offers"
    | "employees"
    | "media_assets"
    | "videos"
    | "history_milestones"
    | "pages";

  await createOrUpdateEntity(col, {
    id: req.entity_id,
    status: params.decision === "approved" ? "published" : "rejected",
    ...(req.entity_type === "announcement" && params.decision === "approved"
      ? { published_at: new Date().toISOString() }
      : {}),
  } as Record<string, unknown> & { id: string });

  return updated;
}

// ============================================================
// DIRECTUS USER & ROLE SYNCHRONIZATION
// ============================================================

async function findOrCreateDirectusRoleId(role: UserRole): Promise<string | null> {
  const roles = await directusRequest<Array<{ id: string; name: string }>>(
    "/roles?fields=id,name"
  ).catch(() => []);
  const match = roles.find((r) => {
    const upper = r.name.toUpperCase();
    if (role === "SUPER_ADMIN") {
      return upper === "ADMINISTRATOR" || upper === "SUPER_ADMIN";
    }
    return upper === role;
  });
  if (match) return match.id;

  const created = await directusRequest<{ id: string }>("/roles", {
    method: "POST",
    body: JSON.stringify({
      name: role,
      description: `KSEB Portal ${role} role`,
    }),
  }).catch(() => null);
  return created?.id ?? null;
}

async function findPortalRoleId(role: UserRole): Promise<string | null> {
  const rows = await directusRequest<Array<{ id: string }>>(
    `/items/roles?filter[code][_eq]=${encodeURIComponent(role)}&limit=1`
  ).catch(() => []);
  return rows[0]?.id ?? null;
}

export async function upsertPortalUser(payload: {
  id?: string;
  name: string;
  email: string;
  role: UserRole;
  password?: string;
  mfa_enabled: boolean;
  is_active: boolean;
}): Promise<AdminUser> {
  const cfg = getCmsConfig();
  if (cfg.useDevFallback) {
    return createOrUpdateEntity<AdminUser>("portal_users", {
      ...(payload.id ? { id: payload.id } : {}),
      name: payload.name,
      email: payload.email,
      role: payload.role,
      mfa_enabled: payload.mfa_enabled,
      is_active: payload.is_active,
      last_login_at: null,
    });
  }

  const [directusRoleId, portalRoleId] = await Promise.all([
    findOrCreateDirectusRoleId(payload.role),
    findPortalRoleId(payload.role),
  ]);
  const directusStatus = payload.is_active ? "active" : "suspended";

  if (payload.id) {
    const existing = await directusRequest<
      AdminUser & { directus_user_id?: string | null }
    >(`/items/portal_users/${payload.id}`).catch(() => null);
    const directusUserId = existing?.directus_user_id || payload.id;

    await directusRequest(`/users/${directusUserId}`, {
      method: "PATCH",
      body: JSON.stringify({
        first_name: payload.name,
        email: payload.email,
        ...(directusRoleId ? { role: directusRoleId } : {}),
        status: directusStatus,
        ...(payload.password ? { password: payload.password } : {}),
      }),
    }).catch(() => undefined);

    return directusRequest<AdminUser>(`/items/portal_users/${payload.id}`, {
      method: "PATCH",
      body: JSON.stringify({
        name: payload.name,
        email: payload.email,
        role: payload.role,
        ...(portalRoleId ? { role_id: portalRoleId } : {}),
        mfa_enabled: payload.mfa_enabled,
        is_active: payload.is_active,
        updated_at: new Date().toISOString(),
      }),
    });
  }

  const existingDirectusUsers = await directusRequest<Array<{ id: string }>>(
    `/users?filter[email][_eq]=${encodeURIComponent(payload.email)}&fields=id&limit=1`
  ).catch(() => []);

  let directusUserId = existingDirectusUsers[0]?.id;
  if (!directusUserId) {
    if (!payload.password || payload.password.length < 8) {
      throw new Error(
        "Initial password (minimum 8 characters) is required when creating a Directus user."
      );
    }
    const createdDirectusUser = await directusRequest<{ id: string }>("/users", {
      method: "POST",
      body: JSON.stringify({
        first_name: payload.name,
        email: payload.email,
        password: payload.password,
        ...(directusRoleId ? { role: directusRoleId } : {}),
        status: directusStatus,
      }),
    });
    directusUserId = createdDirectusUser.id;
  }

  return directusRequest<AdminUser>("/items/portal_users", {
    method: "POST",
    body: JSON.stringify({
      id: directusUserId,
      directus_user_id: directusUserId,
      ...(portalRoleId ? { role_id: portalRoleId } : {}),
      role: payload.role,
      name: payload.name,
      email: payload.email,
      password_hash: "",
      mfa_enabled: payload.mfa_enabled,
      is_active: payload.is_active,
      last_login_at: null,
    }),
  });
}

export async function syncLoginToPortalUser(user: {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}): Promise<{ allowed: boolean; role: UserRole }> {
  const cfg = getCmsConfig();
  if (cfg.useDevFallback || !cfg.staticToken) {
    return { allowed: true, role: user.role };
  }

  const rows = await directusRequest<
    Array<AdminUser & { directus_user_id?: string | null }>
  >(
    `/items/portal_users?filter[email][_eq]=${encodeURIComponent(user.email)}&limit=1`
  ).catch(() => []);

  const existing = rows[0];
  if (existing) {
    if (!existing.is_active) {
      return { allowed: false, role: existing.role };
    }
    await directusRequest(`/items/portal_users/${existing.id}`, {
      method: "PATCH",
      body: JSON.stringify({
        directus_user_id: user.id,
        last_login_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }),
    }).catch(() => undefined);
    return { allowed: true, role: existing.role || user.role };
  }

  const portalRoleId = await findPortalRoleId(user.role);
  await directusRequest("/items/portal_users", {
    method: "POST",
    body: JSON.stringify({
      id: user.id,
      directus_user_id: user.id,
      ...(portalRoleId ? { role_id: portalRoleId } : {}),
      role: user.role,
      name: user.name,
      email: user.email,
      password_hash: "",
      mfa_enabled: false,
      is_active: true,
      last_login_at: new Date().toISOString(),
    }),
  }).catch(() => undefined);

  return { allowed: true, role: user.role };
}
