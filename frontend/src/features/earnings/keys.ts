/** Everything under ["worker", "earnings"] is refreshed together. */
export const EARNINGS_KEYS = {
  all: ["worker", "earnings"] as const,
  today: ["worker", "earnings", "summary", "today"] as const,
  week: ["worker", "earnings", "summary", "week"] as const,
};
