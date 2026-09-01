import type { DirectoryWorker } from "@/features/workers/directory";

export const firstName = (name: string) => name.trim().split(/\s+/)[0] || name;

export const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "?";

/** The API rounds distance to whole kilometres to protect the worker's location, so never show metres. */
export const distanceLabel = (km: number) => `${Math.max(1, Math.round(km))} km`;

/** The API stores codes such as "kok"; people read "Konkani". */
export function languageList(languages: string[]) {
  const names = new Intl.DisplayNames(["en"], { type: "language" });
  return languages.map((l) => (/^[a-z]{2,3}$/i.test(l) ? (names.of(l.toLowerCase()) ?? l) : l)).join(", ");
}

export const AVAILABILITY: Record<DirectoryWorker["availabilityStatus"], { label: string; dot: string }> = {
  AVAILABLE: { label: "Free now", dot: "bg-success" },
  BUSY: { label: "On a job", dot: "bg-marigold-deep" },
  OFFLINE: { label: "Not working right now", dot: "bg-foreground/30" },
};

/** Booking link that asks one worker first. */
export function askHref(worker: { id: string; displayName: string; categorySlug?: string | null }) {
  const params = new URLSearchParams({ worker: worker.id, workerName: worker.displayName });
  if (worker.categorySlug) params.set("category", worker.categorySlug);
  return `/customer/jobs/new?${params}`;
}
