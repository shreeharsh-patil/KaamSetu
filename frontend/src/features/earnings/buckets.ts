import { startOfDay } from "@/features/workers/components/format";
import type { ExpenseItem, RevenueEntry } from "./types";

export interface Bucket {
  key: string;
  /** Under the column. Empty where labelling every one would collide. */
  axis: string;
  label: string;
  earned: number;
  spent: number;
}

const dayKey = (date: Date) => date.toDateString();
const monthKey = (date: Date) => `${date.getFullYear()}-${date.getMonth()}`;

export function daysAgo(count: number): Date {
  const date = startOfDay(new Date());
  date.setDate(date.getDate() - count);
  return date;
}

function fill(buckets: Bucket[], keyOf: (date: Date) => string, revenue: RevenueEntry[], expenses: ExpenseItem[]) {
  const byKey = new Map(buckets.map((b) => [b.key, b]));
  for (const entry of revenue) {
    const bucket = byKey.get(keyOf(new Date(entry.createdAt)));
    if (bucket) bucket.earned += entry.amount;
  }
  for (const expense of expenses) {
    const bucket = byKey.get(keyOf(new Date(expense.createdAt)));
    if (bucket) bucket.spent += expense.amount;
  }
  return buckets;
}

/** One column per calendar day, ending today. */
export function dailyBuckets(days: number, revenue: RevenueEntry[], expenses: ExpenseItem[]): Bucket[] {
  const buckets = Array.from({ length: days }, (_, i) => {
    const date = daysAgo(days - 1 - i);
    const short = days <= 7;
    return {
      key: dayKey(date),
      axis: short
        ? date.toLocaleDateString("en-IN", { weekday: "short" })
        : (days - 1 - i) % 7 === 0
          ? String(date.getDate())
          : "",
      label: date.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }),
      earned: 0,
      spent: 0,
    };
  });
  return fill(buckets, dayKey, revenue, expenses);
}

/** One column per month from the first record to now, at most twelve. */
export function monthlyBuckets(revenue: RevenueEntry[], expenses: ExpenseItem[]): Bucket[] {
  const times = [...revenue, ...expenses].map((entry) => new Date(entry.createdAt).getTime());
  const now = new Date();
  const first = new Date(times.length ? Math.min(...times) : now.getTime());
  const span = (now.getFullYear() - first.getFullYear()) * 12 + now.getMonth() - first.getMonth() + 1;
  const count = Math.min(12, Math.max(6, span));
  const buckets = Array.from({ length: count }, (_, i) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (count - 1 - i), 1);
    return {
      key: monthKey(date),
      axis: date.toLocaleDateString("en-IN", { month: "short" }),
      label: date.toLocaleDateString("en-IN", { month: "long", year: "numeric" }),
      earned: 0,
      spent: 0,
    };
  });
  return fill(buckets, monthKey, revenue, expenses);
}
