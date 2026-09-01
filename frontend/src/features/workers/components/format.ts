import { tradeFor, type Trade } from "@/components/three/tool-art";

const DAY = 24 * 60 * 60 * 1000;

export function startOfDay(date: Date): Date {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

/** Monday 00:00 local: the week a weekly goal is counted over. */
export function startOfWeek(date = new Date()): Date {
  const copy = startOfDay(date);
  copy.setDate(copy.getDate() - ((copy.getDay() + 6) % 7));
  return copy;
}

/** Whole calendar days from today: -1 yesterday, 0 today, 1 tomorrow. */
export function dayOffset(iso: string | Date, now = new Date()): number {
  return Math.round((startOfDay(new Date(iso)).getTime() - startOfDay(now).getTime()) / DAY);
}

export function formatTime(iso: string | Date): string {
  return new Date(iso).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
}

export function formatDay(iso: string | Date): string {
  const offset = dayOffset(iso);
  if (offset === 0) return "Today";
  if (offset === 1) return "Tomorrow";
  if (offset === -1) return "Yesterday";
  return new Date(iso).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
}

export function formatWhen(iso: string): string {
  return `${formatDay(iso)}, ${formatTime(iso)}`;
}

export function formatKm(km: number): string {
  return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`;
}

export function jobTrade(category: string, title: string): Trade {
  const fromCategory = tradeFor(category);
  return fromCategory === "general-handyman" ? tradeFor(title) : fromCategory;
}

export function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

/** "Ribandar, Panaji", without saying the town twice. */
export const formatPlace = ({ locality, city }: { locality: string; city: string }) => (locality && locality !== city ? `${locality}, ${city}` : city);
