const date = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" });
const dateTime = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

const valid = (value?: string | null) => {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
};

export const formatDate = (value?: string | null) => {
  const d = valid(value);
  return d ? date.format(d) : "Not recorded";
};

export const formatDateTime = (value?: string | null) => {
  const d = valid(value);
  return d ? dateTime.format(d) : "Not recorded";
};

/** "5 minutes", "3 hours", "12 days": how long something has been waiting. */
export function ageOf(value: string, now = Date.now()) {
  const minutes = Math.max(1, Math.round((now - new Date(value).getTime()) / 60_000));
  const plural = (n: number, unit: string) => `${n} ${unit}${n === 1 ? "" : "s"}`;
  if (minutes < 60) return plural(minutes, "minute");
  if (minutes < 60 * 24) return plural(Math.round(minutes / 60), "hour");
  return plural(Math.round(minutes / (60 * 24)), "day");
}

/** "USER_ROLE_CHANGED" reads as "User role changed". */
export function sentence(code?: string | null) {
  if (!code) return "";
  const words = code.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[_-]+/g, " ").toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** "1 report", "12 reports", "50+ reports" when more pages are waiting. */
export const countLabel = (n: number, more: boolean | undefined, one: string, many = `${one}s`) =>
  `${n}${more ? "+" : ""} ${n === 1 && !more ? one : many}`;

export const shortId = (id: string) => id.slice(-6);
