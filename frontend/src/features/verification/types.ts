export type VerificationType = "GOVERNMENT_ID" | "ADDRESS_PROOF" | "POLICE_CLEARANCE" | "TRADE_CERTIFICATE" | "OTHER";
export type VerificationStatus = "PENDING" | "APPROVED" | "REJECTED" | "REQUIRES_MORE_INFO";

export interface VerificationRequest {
  id: string;
  type: VerificationType;
  status: VerificationStatus;
  /** The reviewer's note, when they left one. */
  reason?: string | null;
  createdAt: string;
  reviewedAt?: string | null;
  documents: Array<{ url: string; key?: string; mimeType?: string }>;
}
