export type NotificationType =
  | "JOB_OFFER"
  | "JOB_STATUS"
  | "JOB_ACCEPTED"
  | "JOB_COMPLETED"
  | "MESSAGE"
  | "NEW_MESSAGE"
  | "PAYMENT"
  | "SYSTEM";

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  type: NotificationType;
  read: boolean;
  link?: string;
  /** Ids the server attached: conversationId, jobId, offerId. */
  data?: Record<string, unknown>;
  createdAt: string;
}
