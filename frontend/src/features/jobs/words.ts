import { tradeFor, type Trade } from "@/components/three/tool-art";
import type { Job, JobStatus } from "./types";

const PEOPLE: Record<Trade, string> = {
  plumbing: "plumber",
  electrician: "electrician",
  carpentry: "carpenter",
  painting: "painter",
  "ac-repair": "AC technician",
  "appliance-repair": "appliance technician",
  welding: "welder",
  "home-cleaning": "cleaner",
  "motorbike-repair": "bike mechanic",
  "general-handyman": "handyman",
};

/** "plumber" for a plumbing job or category. */
export function personFor(slugOrName?: string | null): string {
  return PEOPLE[tradeFor(slugOrName)];
}

/** "a plumber", "an electrician". */
export function aPerson(slugOrName?: string | null): string {
  const person = personFor(slugOrName);
  return `${/^[aeio]|^AC/i.test(person) ? "an" : "a"} ${person}`;
}

export const MATCHING_STATUSES: JobStatus[] = ["OPEN", "MATCHING", "OFFERED"];
export const LIVE_STATUSES: JobStatus[] = ["ACCEPTED", "EN_ROUTE", "ARRIVED", "IN_PROGRESS"];
const CLOSED_STATUSES: JobStatus[] = ["COMPLETED", "CANCELLED", "EXPIRED"];

export const isMatching = (status: JobStatus) => MATCHING_STATUSES.includes(status);
export const isActive = (status: JobStatus) => !CLOSED_STATUSES.includes(status);

export function jobHref(job: Pick<Job, "id" | "status">): string {
  return isMatching(job.status) ? `/customer/jobs/${job.id}/matching` : `/customer/jobs/${job.id}`;
}

export const firstName = (name?: string | null) => name?.trim().split(/\s+/)[0] ?? "";

/** What is happening, and what happens next, in the customer's words. */
export function jobStory(job: Job): { headline: string; next: string } {
  const who = firstName(job.worker?.name) || `Your ${personFor(job.categorySlug || job.category)}`;
  switch (job.status) {
    case "DRAFT":
      return { headline: "Not posted yet", next: "This job has not been sent to anyone." };
    case "OPEN":
    case "MATCHING":
      return {
        headline: `Finding you ${aPerson(job.categorySlug || job.category)}`,
        next: "We are asking people near you. You can leave this screen.",
      };
    case "OFFERED":
      return {
        headline: "Waiting for a yes",
        next: "Your job has been sent. The first person to accept gets it.",
      };
    case "ACCEPTED":
      return { headline: `${who} took your job`, next: "They have your address. This updates when they set off." };
    case "EN_ROUTE":
      return { headline: `${who} is on the way`, next: "Keep your phone close in case they need directions." };
    case "ARRIVED":
      return { headline: `${who} has arrived`, next: "Let them in and show them the problem." };
    case "IN_PROGRESS":
      return { headline: "Work is under way", next: `${who} marks the job done when finished.` };
    case "COMPLETED":
      return { headline: "Job done", next: "Your receipt is ready." };
    case "CANCELLED":
      return { headline: "Booking cancelled", next: "Nobody is coming for this job." };
    case "EXPIRED":
      return { headline: "Nobody was free", next: "No one accepted in time. Book again to retry." };
    case "DISPUTED":
      return { headline: "Problem under review", next: "The job is paused while the reported problem is looked at." };
    default:
      return { headline: job.title, next: "" };
  }
}
