import { apiClient } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import type {
  AdminDispute,
  AdminJob,
  AdminReport,
  AdminStats,
  AdminUser,
  AdminWorker,
  AuditLog,
  JobDetail,
  JobEvent,
  Page,
  ReportStatus,
  ResolveDisputePayload,
  VerificationRequest,
} from "./types";

type Raw = Record<string, unknown>;
type Params = Record<string, string | number | undefined>;

const text = (v: unknown) => (typeof v === "string" && v.trim() ? v : null);
const num = (v: unknown) => (typeof v === "number" ? v : 0);

/** Lists are cursor paged. Admin lists allow 100 a page; the others cap at 50. */
async function list<T>(path: string, params: Params, limit = 100): Promise<Page<T>> {
  const res = await apiClient.get<Partial<Page<T>>>(path, { params: { limit, ...params } });
  return { items: res.items ?? [], nextCursor: res.nextCursor ?? null, hasMore: Boolean(res.hasMore) };
}

const mapPage = <T>(page: Page<Raw>, map: (r: Raw) => T): Page<T> => ({ ...page, items: page.items.map(map) });

export function toAdminUser(u: Raw): AdminUser {
  const fullName = [u.firstName, u.lastName].filter(Boolean).join(" ");
  return {
    id: String(u.id ?? u._id ?? ""),
    name: text(u.name) ?? text(fullName),
    phone: String(u.phoneNumber ?? u.phone ?? ""),
    email: text(u.email),
    role: (u.role as AdminUser["role"]) ?? "CUSTOMER",
    status: (u.status as AdminUser["status"]) ?? "ACTIVE",
    phoneVerified: Boolean(u.phoneVerified),
    preferredLanguage: text(u.preferredLanguage),
    lastLoginAt: text(u.lastLoginAt),
    createdAt: String(u.createdAt ?? ""),
  };
}

export function toAdminWorker(w: Raw): AdminWorker {
  const rating = (w.rating ?? {}) as Raw;
  const stats = (w.stats ?? {}) as Raw;
  const skills = Array.isArray(w.skills) ? (w.skills as Raw[]) : [];
  return {
    id: String(w.id ?? w._id ?? ""),
    userId: String(w.userId ?? ""),
    name: text(w.displayName) ?? "Unnamed worker",
    bio: text(w.bio),
    skills: skills.map((s) => ({ skillId: String(s.skillId ?? ""), experienceYears: num(s.experienceYears) })),
    languages: Array.isArray(w.languages) ? w.languages.map(String) : [],
    serviceRadiusKm: typeof w.serviceRadiusKm === "number" ? w.serviceRadiusKm : null,
    availabilityStatus: (w.availabilityStatus as AdminWorker["availabilityStatus"]) ?? "OFFLINE",
    verificationStatus: (w.verificationStatus as AdminWorker["verificationStatus"]) ?? "UNVERIFIED",
    rating: { average: num(rating.average), count: num(rating.count) },
    completedJobs: num(stats.completedJobs),
    cancelledJobs: num(stats.cancelledJobs),
    createdAt: String(w.createdAt ?? ""),
  };
}

export const adminApi = {
  getStats: () => apiClient.get<AdminStats>(API_ENDPOINTS.ADMIN.STATS),

  getUsers: async (params: { search?: string; role?: string; status?: string; cursor?: string }) =>
    mapPage(await list<Raw>(API_ENDPOINTS.ADMIN.USERS, params), toAdminUser),

  getUser: async (id: string) => toAdminUser(await apiClient.get<Raw>(`${API_ENDPOINTS.ADMIN.USERS}/${id}`)),

  setSuspended: (userId: string, suspended: boolean, reason: string) =>
    apiClient.post(`${API_ENDPOINTS.ADMIN.USERS}/${userId}/${suspended ? "suspend" : "restore"}`, { reason }),

  getWorkers: async (params: { verificationStatus?: string; availabilityStatus?: string; cursor?: string }) =>
    mapPage(await list<Raw>(API_ENDPOINTS.ADMIN.WORKERS, params), toAdminWorker),

  getJobs: (params: { status?: string; cursor?: string }) => list<AdminJob>(API_ENDPOINTS.ADMIN.JOBS, params),

  getJob: async (id: string) => (await apiClient.get<{ job: JobDetail }>(API_ENDPOINTS.JOBS.DETAIL(id))).job,

  getJobEvents: async (id: string) =>
    (await apiClient.get<{ events: JobEvent[] }>(API_ENDPOINTS.JOBS.EVENTS(id))).events ?? [],

  getVerifications: (params: { status?: string; cursor?: string }) =>
    list<VerificationRequest>(API_ENDPOINTS.ADMIN.VERIFICATIONS, params, 50),

  reviewVerification: (id: string, status: "APPROVED" | "REJECTED", reason?: string) =>
    apiClient.patch(`${API_ENDPOINTS.ADMIN.VERIFICATIONS}/${id}/review`, { status, reason }),

  getDisputes: (params: { status?: string; cursor?: string }) =>
    list<AdminDispute>(API_ENDPOINTS.ADMIN.DISPUTES, params, 50),

  resolveDispute: (id: string, payload: ResolveDisputePayload) =>
    apiClient.patch(API_ENDPOINTS.ADMIN.RESOLVE_DISPUTE(id), payload),

  getReports: (params: { status?: string; targetType?: string; cursor?: string }) =>
    list<AdminReport>(API_ENDPOINTS.REPORTS.LIST, params, 50),

  updateReport: (id: string, status: ReportStatus, resolutionNotes?: string) =>
    apiClient.patch<AdminReport>(API_ENDPOINTS.REPORTS.UPDATE(id), { status, resolutionNotes }),

  getAuditLogs: (params: { resourceType?: string; cursor?: string }) =>
    list<AuditLog>(API_ENDPOINTS.ADMIN.AUDIT_LOGS, params),
};
