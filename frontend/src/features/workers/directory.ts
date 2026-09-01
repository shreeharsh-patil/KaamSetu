import { apiClient } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";

export type DirectorySort = "nearest" | "rating" | "jobs" | "rate";

export interface DirectoryWorker {
  /** Worker profile id: what every public screen and preferredWorkerId use. */
  id: string;
  displayName: string;
  bio: string | null;
  profilePhotoUrl: string | null;
  category: { id: string; name: string; slug: string } | null;
  skills: string[];
  languages: string[];
  city: string | null;
  distanceKm: number | null;
  /** Rupees, like job estimatedPrice. Only the earnings ledger uses paise. */
  hourlyRate: number | null;
  rateNote: string | null;
  rating: { average: number; count: number };
  completedJobs: number;
  availabilityStatus: "AVAILABLE" | "BUSY" | "OFFLINE";
  isVerified: boolean;
}

export interface DirectoryQuery {
  category?: string;
  q?: string;
  lat?: number;
  lng?: number;
  radiusKm?: number;
  minRating?: number;
  availableNow?: boolean;
  verifiedOnly?: boolean;
  sort?: DirectorySort;
  page?: number;
  limit?: number;
}

export interface PriceGuideEntry {
  category: { id: string; name: string; slug: string };
  /** Completed jobs with a recorded price that the figures come from. */
  sampleSize: number;
  /** Rupees. Null until there are at least 3 completed jobs. */
  low: number | null;
  typical: number | null;
  high: number | null;
}

function toParams(query: DirectoryQuery): Record<string, string> {
  return Object.fromEntries(
    Object.entries(query)
      .filter(([, v]) => v !== undefined && v !== "" && v !== false)
      .map(([k, v]) => [k, String(v)])
  );
}

export const directoryApi = {
  search: (query: DirectoryQuery) =>
    apiClient.get<{ workers: DirectoryWorker[]; total: number; page: number; hasMore: boolean }>(
      API_ENDPOINTS.WORKERS.LIST,
      { params: toParams(query), skipAuth: true }
    ),
  priceGuide: () =>
    apiClient.get<{ entries: PriceGuideEntry[] }>(API_ENDPOINTS.CATEGORIES.PRICE_GUIDE, { skipAuth: true }),
  saved: () => apiClient.get<{ workers: DirectoryWorker[] }>(API_ENDPOINTS.CUSTOMERS.SAVED_WORKERS),
  save: (workerId: string) => apiClient.put<{ saved: true }>(API_ENDPOINTS.CUSTOMERS.SAVED_WORKER(workerId), {}),
  unsave: (workerId: string) => apiClient.delete<{ saved: false }>(API_ENDPOINTS.CUSTOMERS.SAVED_WORKER(workerId)),
};

export const DIRECTORY_KEYS = {
  search: (query: DirectoryQuery) => ["workers", "directory", query] as const,
  priceGuide: ["price-guide"] as const,
  saved: ["saved-workers"] as const,
};
