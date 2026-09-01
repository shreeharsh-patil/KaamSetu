import { apiClient } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";

export const REPORT_REASONS = [
  { value: "FRAUD", label: "Cheating or asking for money unfairly" },
  { value: "SAFETY_CONCERN", label: "I felt unsafe" },
  { value: "HARASSMENT", label: "Harassment" },
  { value: "INAPPROPRIATE_BEHAVIOR", label: "Rude or inappropriate behaviour" },
  { value: "POOR_SERVICE", label: "Bad work" },
  { value: "SPAM", label: "Fake profile or spam" },
  { value: "OTHER", label: "Something else" },
] as const;

export type ReportReason = (typeof REPORT_REASONS)[number]["value"];

export const reportsApi = {
  reportUser: (userId: string, reason: ReportReason, description: string) =>
    apiClient.post<{ id: string }>(API_ENDPOINTS.REPORTS.CREATE, {
      targetType: "USER",
      targetId: userId,
      reason,
      description,
    }),
};
