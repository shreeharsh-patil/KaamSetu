import type { AppNotification } from "./types";

const id = (value: unknown) => (typeof value === "string" && value ? value : null);

/** The page a notification is about, for this role. Null when there is nowhere to go. */
export function notificationHref(n: AppNotification, role?: string): string | null {
  const conversationId = id(n.data?.["conversationId"]);
  const offerId = id(n.data?.["offerId"]);
  const jobId = id(n.data?.["jobId"]) ?? n.link?.match(/^\/jobs\/([^/?#]+)/)?.[1] ?? null;
  const worker = role === "WORKER";

  if (conversationId) return `/messages/${conversationId}`;
  if (worker && offerId) return `/worker/offers/${offerId}`;
  if (worker && n.type === "JOB_OFFER") return "/worker/offers";
  if (jobId) {
    if (role === "CUSTOMER") return `/customer/jobs/${jobId}`;
    if (worker) return `/worker/jobs/${jobId}`;
    return "/admin/jobs";
  }
  // "/jobs/..." has no page of its own.
  return n.link && n.link.startsWith("/") && !n.link.startsWith("/jobs") ? n.link : null;
}
