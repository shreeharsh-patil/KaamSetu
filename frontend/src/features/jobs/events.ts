import type { Job, JobEvent } from "./types";
import { firstName } from "./words";

export interface ActivityEntry {
  id: string;
  text: string;
  at: string;
  detail?: string;
}

const REASONS: Record<string, string> = {
  PAYMENT_ISSUE: "Payment issue",
  POOR_QUALITY: "Poor quality work",
  NO_SHOW: "Did not turn up",
  PROPERTY_DAMAGE: "Damage to property",
  UNPROFESSIONAL_BEHAVIOUR: "Unprofessional behaviour",
  OTHER: "Something else",
};

function sentence(event: JobEvent, job: Job): string | null {
  const worker = firstName(job.worker?.name) || "The worker";
  const byYou = event.actorId === job.customer.id;
  const actor = byYou ? "You" : event.actorRole === "WORKER" ? worker : "KaamSetu support";

  switch (event.eventType) {
    case "CREATED":
      return "You booked this job";
    case "UPDATED":
      return `${actor} changed the details`;
    case "MATCHING_STARTED":
      return "We started looking for someone nearby";
    case "OFFER_CREATED":
    case "STATUS_CHANGED":
      return event.newState === "OFFERED" ? "Your job was sent to people nearby" : null;
    case "OFFER_ACCEPTED":
    case "WORKER_ASSIGNED":
      return `${worker} accepted the job`;
    case "TRAVEL_STARTED":
      return `${worker} set off`;
    case "WORKER_ARRIVED":
      return `${worker} arrived`;
    case "JOB_STARTED":
      return "Work started";
    case "JOB_COMPLETED":
      return "Work finished";
    case "CANCELLED":
      return `${actor} cancelled the job`;
    case "DISPUTE_RAISED":
      return `${actor} reported a problem`;
    case "DISPUTE_RESOLVED":
      return "The reported problem was closed";
    default:
      // PUBLISHED, OFFER_REJECTED and OFFER_WITHDRAWN are internal noise here.
      return null;
  }
}

/** Audit events as a short story: oldest first, no repeats. */
export function toActivity(events: JobEvent[], job: Job): ActivityEntry[] {
  const entries: ActivityEntry[] = [];
  const seen = new Set<string>();
  for (const event of events) {
    const text = sentence(event, job);
    if (!text || seen.has(text)) continue;
    seen.add(text);
    const detail = event.reason ? (REASONS[event.reason] ?? event.reason) : undefined;
    entries.push({ id: event.id, text, at: event.createdAt, detail });
  }
  return entries;
}
