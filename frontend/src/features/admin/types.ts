/** Shapes the admin screens work with. They mirror what the API actually returns. */

export interface Page<T> {
  items: T[];
  nextCursor: string | null;
  hasMore: boolean;
}

export interface AdminStats {
  totalUsers: number;
  totalWorkers: number;
  verifiedWorkers: number;
  activeJobs: number;
  completedJobs: number;
  openDisputes: number;
  /** Job revenue recorded in the ledger, in paise. */
  platformGmv: number;
}

export type Role = "CUSTOMER" | "WORKER" | "ADMIN" | "SUPPORT";
export type AccountStatus = "ACTIVE" | "SUSPENDED" | "PENDING_VERIFICATION" | "DELETED";

export interface AdminUser {
  id: string;
  name: string | null;
  phone: string;
  email: string | null;
  role: Role;
  status: AccountStatus;
  phoneVerified: boolean;
  preferredLanguage: string | null;
  lastLoginAt: string | null;
  createdAt: string;
}

export type VerificationStatus = "UNVERIFIED" | "PENDING" | "VERIFIED" | "REJECTED";
export type Availability = "AVAILABLE" | "BUSY" | "OFFLINE";

export interface AdminWorker {
  id: string;
  userId: string;
  name: string;
  bio: string | null;
  skills: Array<{ skillId: string; experienceYears: number }>;
  languages: string[];
  serviceRadiusKm: number | null;
  availabilityStatus: Availability;
  verificationStatus: VerificationStatus;
  rating: { average: number; count: number };
  completedJobs: number;
  cancelledJobs: number;
  createdAt: string;
}

export interface AdminJob {
  id: string;
  title: string;
  description: string | null;
  status: string;
  urgency: string | null;
  categoryId: string;
  customerId: string;
  assignedWorkerId: string | null;
  createdAt: string;
  updatedAt: string;
}

/** GET /jobs/:id, used for the parts the admin list leaves out. */
export interface JobDetail extends AdminJob {
  category?: { id: string; name: string; slug: string };
  customer?: { id: string; displayName: string; phoneNumber?: string };
  assignedWorker?: { id: string; displayName: string; phoneNumber?: string } | null;
  address?: { line: string; city: string; state: string; pincode: string };
  estimatedPrice?: number | null;
  preferredTime?: string;
}

export interface JobEvent {
  id: string;
  actorRole: string;
  eventType: string;
  newState?: string | null;
  reason?: string | null;
  createdAt: string;
}

export interface VerificationRequest {
  id: string;
  workerId: string;
  type: string;
  documents: Array<{ url: string; mimeType?: string; documentType?: string; uploadedAt?: string }>;
  status: "PENDING" | "APPROVED" | "REJECTED" | "REQUIRES_MORE_INFO";
  reason: string | null;
  reviewedAt: string | null;
  createdAt: string;
}

export interface AdminDispute {
  id: string;
  jobId: string;
  initiatorId: string;
  respondentId: string;
  reason: string;
  description: string;
  evidence?: string[];
  status: "OPEN" | "UNDER_REVIEW" | "RESOLVED" | "REJECTED";
  resolution: { summary: string; refundPaise?: number; actionTaken?: string } | null;
  createdAt: string;
}

export interface ResolveDisputePayload {
  status: "RESOLVED" | "REJECTED";
  summary: string;
  refundPaise?: number;
  actionTaken?: string;
}

export type ReportStatus = "PENDING" | "INVESTIGATING" | "RESOLVED" | "DISMISSED";

export interface AdminReport {
  id: string;
  reporterId: string;
  targetType: "USER" | "JOB" | "MESSAGE" | "REVIEW";
  targetId: string;
  reason: string;
  description: string;
  evidence?: string[];
  status: ReportStatus;
  resolutionNotes: string | null;
  resolvedAt: string | null;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  actorId: string;
  actorRole: Role;
  action: string;
  resourceType: string;
  resourceId: string;
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
  ipAddress: string | null;
  details?: Record<string, unknown>;
  createdAt: string;
}
