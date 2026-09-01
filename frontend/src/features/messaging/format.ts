import type { ConversationSummary, MessageViewModel } from "./types";

const dayStart = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

export function dayLabel(iso: string) {
  const date = new Date(iso);
  const days = Math.round((dayStart(new Date()) - dayStart(date)) / 86_400_000);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    ...(date.getFullYear() === new Date().getFullYear() ? {} : { year: "numeric" }),
  });
}

export const timeLabel = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true });

/** Time for today, the day for anything older. */
export const listTime = (iso: string) => (dayLabel(iso) === "Today" ? timeLabel(iso) : dayLabel(iso));

export function previewText(last: ConversationSummary["lastMessage"]) {
  if (!last) return "No messages yet";
  if (last.type === "IMAGE") return "Photo";
  if (last.type === "LOCATION") return "Location shared";
  return last.content;
}

/** Ownership is decided by user id only, never by role. */
export const isMine = (m: Pick<MessageViewModel, "senderId" | "sender">, userId?: string) =>
  Boolean(userId && (m.sender?.id === userId || m.senderId === userId));

export function jobHref(role: string | undefined, jobId: string) {
  if (role === "WORKER") return `/worker/jobs/${jobId}`;
  if (role === "CUSTOMER") return `/customer/jobs/${jobId}`;
  return "/admin/jobs";
}
