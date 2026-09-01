import { apiClient } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { QUERY_KEYS } from "@/lib/api/query-keys";
import type { User } from "@/features/auth/types";
import { mapApiJobToView } from "@/features/jobs/mappers";
import type { ApiJobView, Job, ServiceCategory, ServiceSkill } from "@/features/jobs/types";
import type { WorkerEnrollmentRequest, WorkerProfile, WorkerProfileUpdate } from "./types";

export const WORKER_KEYS = {
  profile: ["worker", "profile"] as const,
  /** Under ["jobs"] so the socket job events refresh it. */
  jobs: QUERY_KEYS.JOBS.LIST({ role: "worker" }),
};

export const workersApi = {
  categories: async (): Promise<ServiceCategory[]> => {
    const response = await apiClient.get<{ categories: ServiceCategory[] }>(API_ENDPOINTS.CATEGORIES.LIST, { skipAuth: true });
    return response.categories;
  },
  skills: async (categoryId: string): Promise<ServiceSkill[]> => {
    const response = await apiClient.get<{ skills: ServiceSkill[] }>(API_ENDPOINTS.CATEGORIES.SKILLS(categoryId), { skipAuth: true });
    return response.skills;
  },
  enroll: (request: WorkerEnrollmentRequest) => apiClient.post<{ user: User; profile: WorkerProfile }>(API_ENDPOINTS.WORKERS.ENROLL, request),
  me: () => apiClient.get<WorkerProfile>(API_ENDPOINTS.WORKERS.ME),
  /** Every job assigned to the signed-in worker, any status, newest first. */
  jobs: async (): Promise<Job[]> => {
    const all: Job[] = [];
    let cursor: string | undefined;
    // 20 pages of 50 is a safety stop, far beyond a real history.
    for (let page = 0; page < 20; page += 1) {
      const response = await apiClient.get<{ jobs: ApiJobView[]; nextCursor: string | null; hasMore: boolean }>(API_ENDPOINTS.JOBS.LIST, {
        params: { status: "ASSIGNED", limit: 50, cursor },
      });
      all.push(...response.jobs.map(mapApiJobToView));
      if (!response.hasMore || !response.nextCursor) break;
      cursor = response.nextCursor;
    }
    return all;
  },
  updateProfile: (update: WorkerProfileUpdate) => apiClient.patch<WorkerProfile>(API_ENDPOINTS.WORKERS.ME, update),
  updateAvailability: (availabilityStatus: WorkerProfile["availabilityStatus"]) => apiClient.put<WorkerProfile>(API_ENDPOINTS.WORKERS.AVAILABILITY, { availabilityStatus }),
  updateServiceRadius: (radiusKm: number) => apiClient.put<WorkerProfile>(API_ENDPOINTS.WORKERS.SERVICE_RADIUS, { radiusKm }),
  updateGoal: (weeklyGoalPaise: number | null) => apiClient.put<WorkerProfile>(API_ENDPOINTS.WORKERS.GOAL, { weeklyGoalPaise }),
};
