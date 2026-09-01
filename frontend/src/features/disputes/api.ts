import { apiClient } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";

export type DisputeReason =
  | "PAYMENT_ISSUE"
  | "POOR_QUALITY"
  | "NO_SHOW"
  | "PROPERTY_DAMAGE"
  | "UNPROFESSIONAL_BEHAVIOUR"
  | "OTHER";

export type DisputeStatus = "OPEN" | "UNDER_REVIEW" | "RESOLVED" | "REJECTED";

export interface Dispute {
  id: string;
  jobId: string;
  reason: DisputeReason;
  description: string;
  status: DisputeStatus;
  resolution?: { summary: string; refundPaise?: number; actionTaken?: string } | null;
  createdAt: string;
  resolvedAt?: string | null;
}

interface DisputePage {
  items: Dispute[];
  nextCursor: string | null;
  hasMore: boolean;
}

export const disputesApi = {
  mine: (params?: { jobId?: string; limit?: number; cursor?: string }) =>
    apiClient.get<DisputePage>(API_ENDPOINTS.DISPUTES.MINE, { params }),
  create: (input: { jobId: string; reason: DisputeReason; description: string }) =>
    apiClient.post<Dispute>(API_ENDPOINTS.DISPUTES.CREATE, input),
};

export const DISPUTE_KEYS = {
  all: ["disputes", "mine"] as const,
  forJob: (jobId: string) => ["disputes", "mine", jobId] as const,
};

export const DISPUTE_REASONS: { id: DisputeReason; label: string; note: string }[] = [
  { id: "NO_SHOW", label: "They did not turn up", note: "Nobody came, or they left without starting." },
  { id: "POOR_QUALITY", label: "The work is not right", note: "It is unfinished, or the problem is back." },
  { id: "PROPERTY_DAMAGE", label: "Something got damaged", note: "Damage to your home or belongings." },
  { id: "PAYMENT_ISSUE", label: "A problem with payment", note: "Asked for more than agreed, or charged twice." },
  { id: "UNPROFESSIONAL_BEHAVIOUR", label: "How they behaved", note: "Rude, unsafe or inappropriate conduct." },
  { id: "OTHER", label: "Something else", note: "Tell us in your own words." },
];

export const reasonLabel = (reason: DisputeReason) =>
  DISPUTE_REASONS.find((r) => r.id === reason)?.label ?? "Problem";

export const DISPUTE_STATUS_LABEL: Record<DisputeStatus, string> = {
  OPEN: "Sent to our team",
  UNDER_REVIEW: "Being looked at",
  RESOLVED: "Resolved",
  REJECTED: "Closed without action",
};

export const isOpenDispute = (dispute: Dispute) => dispute.status === "OPEN" || dispute.status === "UNDER_REVIEW";
