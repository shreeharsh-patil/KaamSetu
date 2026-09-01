import type { DirectoryWorker } from "@/features/workers/directory";

export interface WorkerReview {
  id: string;
  overallRating: number;
  /** Only set when the customer scored it. */
  qualityRating?: number;
  punctualityRating?: number;
  communicationRating?: number;
  comment: string;
  createdAt: string;
}

export interface ReviewPage {
  reviews: WorkerReview[];
  nextCursor: string | null;
}

export interface CreateReviewInput {
  jobId: string;
  overallRating: number;
  qualityRating?: number;
  punctualityRating?: number;
  communicationRating?: number;
  comment?: string;
}

export interface PublicWorkerProfile {
  /** Worker profile id. */
  id: string;
  name: string;
  photoUrl: string | null;
  bio: string | null;
  isVerified: boolean;
  category: { name: string; slug: string } | null;
  skills: Array<{ name: string; years: number; verified: boolean }>;
  languages: string[];
  city: string | null;
  radiusKm: number | null;
  hourlyRate: number | null;
  rateNote: string | null;
  rating: { average: number; count: number };
  completedJobs: number;
  availability: DirectoryWorker["availabilityStatus"] | null;
  portfolio: Array<{ id: string; title: string; description: string | null; imageUrl: string }>;
}
