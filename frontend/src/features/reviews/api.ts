import { apiClient } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import type { DirectoryWorker } from "@/features/workers/directory";
import type { CreateReviewInput, PublicWorkerProfile, ReviewPage, WorkerReview } from "./types";

interface ApiPublicWorkerProfile {
  id: string;
  displayName: string;
  bio?: string | null;
  profilePhotoUrl?: string | null;
  category: { name: string; slug: string } | null;
  skills?: Array<{ skillName?: string; experienceYears?: number; verified?: boolean }>;
  languages?: string[];
  serviceArea?: { city?: string | null; radiusKm?: number | null };
  pricing?: { hourlyRate?: number | null; customRateDescription?: string | null };
  rating?: { average: number; count: number };
  stats?: { completedJobs: number };
  verificationStatus?: string;
  availabilityStatus?: DirectoryWorker["availabilityStatus"];
  portfolio?: Array<{ id: string; title: string; description?: string | null; imageUrl: string }>;
}

interface ApiReview {
  id: string;
  rating: number;
  quality?: number;
  punctuality?: number;
  communication?: number;
  comment?: string | null;
  createdAt: string;
}

function mapReview(review: ApiReview): WorkerReview {
  return {
    id: review.id,
    overallRating: review.rating,
    qualityRating: review.quality,
    punctualityRating: review.punctuality,
    communicationRating: review.communication,
    comment: review.comment ?? "",
    createdAt: review.createdAt,
  };
}

export const reviewsApi = {
  /** `routeId` is a profile id from the directory, or a user id from a job. */
  getPublicWorkerProfile: async (routeId: string): Promise<PublicWorkerProfile> => {
    const profile = await apiClient.get<ApiPublicWorkerProfile>(API_ENDPOINTS.WORKERS.PROFILE(routeId), {
      skipAuth: true,
    });
    return {
      id: profile.id,
      name: profile.displayName,
      photoUrl: profile.profilePhotoUrl ?? null,
      bio: profile.bio || null,
      isVerified: profile.verificationStatus === "VERIFIED",
      category: profile.category,
      skills: (profile.skills ?? []).flatMap((s) =>
        s.skillName ? [{ name: s.skillName, years: s.experienceYears ?? 0, verified: Boolean(s.verified) }] : []
      ),
      languages: profile.languages ?? [],
      city: profile.serviceArea?.city ?? null,
      radiusKm: profile.serviceArea?.radiusKm ?? null,
      hourlyRate: profile.pricing?.hourlyRate ?? null,
      rateNote: profile.pricing?.customRateDescription ?? null,
      rating: profile.rating ?? { average: 0, count: 0 },
      completedJobs: profile.stats?.completedJobs ?? 0,
      availability: profile.availabilityStatus ?? null,
      portfolio: (profile.portfolio ?? []).map((p) => ({ ...p, description: p.description ?? null })),
    };
  },

  getWorkerReviews: async (workerId: string, cursor?: string): Promise<ReviewPage> => {
    const res = await apiClient.get<{ items: ApiReview[]; nextCursor?: string | null }>(
      API_ENDPOINTS.REVIEWS.WORKER_REVIEWS(workerId),
      { params: { limit: 10, cursor }, skipAuth: true }
    );
    return { reviews: res.items.map(mapReview), nextCursor: res.nextCursor ?? null };
  },

  submitReview: async (jobId: string, data: Omit<CreateReviewInput, "jobId">): Promise<WorkerReview> => {
    const review = await apiClient.post<ApiReview>(API_ENDPOINTS.REVIEWS.CREATE, {
      jobId,
      rating: data.overallRating,
      quality: data.qualityRating,
      punctuality: data.punctualityRating,
      communication: data.communicationRating,
      comment: data.comment,
    });
    return mapReview(review);
  },
};
