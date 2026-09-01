import { apiClient } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { rupeesToPaise, paiseToRupees } from "@/lib/money/format-money";
import type { EarningsJobItem, EarningsSummary, ExpenseItem, CreateExpenseInput, RevenueEntry } from "./types";
import { startOfWeek } from "@/features/workers/components/format";

/** A page cap so a very long history cannot loop forever: 10 pages is 500 jobs or 1000 expenses. */
const MAX_PAGES = 10;

interface Page { items?: Array<Record<string, unknown>>; nextCursor?: string | null }

async function fetchSummary(since?: Date): Promise<EarningsSummary> {
  // "custom" with our own start keeps days aligned to the worker's clock, not the server's.
  const response = await apiClient.get<{
    grossRevenue: number; totalExpenses: number; netEarnings: number;
    totalJobs: number; hoursWorked: number; earningsPerHour: number;
  }>(API_ENDPOINTS.EARNINGS.SUMMARY, { params: { timeRange: "custom", startDate: since?.toISOString() } });
  return {
    grossRevenue: paiseToRupees(response.grossRevenue),
    expenses: paiseToRupees(response.totalExpenses),
    netEarnings: paiseToRupees(response.netEarnings),
    jobsCompleted: response.totalJobs,
    hoursWorked: response.hoursWorked,
    earningsPerHour: paiseToRupees(response.earningsPerHour),
  };
}

const toExpense = (item: Record<string, unknown>): ExpenseItem => ({
  id: String(item.id ?? item._id ?? ""),
  jobId: item.jobId ? String(item.jobId) : undefined,
  category: item.category as ExpenseItem["category"],
  // Expense amounts arrive as integer paise.
  amount: paiseToRupees(Number(item.amount ?? 0)),
  note: String(item.note ?? ""),
  createdAt: String(item.createdAt ?? new Date().toISOString()),
});

const toJob = (item: Record<string, unknown>): EarningsJobItem => ({
  id: String(item.jobId ?? item.id ?? ""),
  jobTitle: String(item.title ?? "Completed job"),
  amount: paiseToRupees(Number(item.revenue ?? 0)),
  expenses: paiseToRupees(Number(item.expenses ?? 0)),
  netEarnings: paiseToRupees(Number(item.netEarnings ?? 0)),
  durationHours: Number(item.durationHours ?? 0),
  completedAt: new Date(String(item.completedAt ?? new Date())).toISOString(),
});

export const earningsApi = {
  getSummary: fetchSummary,

  /** Monday to now, the window a weekly goal is counted over. */
  getWeekSummary: () => fetchSummary(startOfWeek()),

  getExpensesSince: async (since?: Date): Promise<ExpenseItem[]> => {
    const all: ExpenseItem[] = [];
    let cursor: string | undefined;
    for (let page = 0; page < MAX_PAGES; page++) {
      const response: Page = await apiClient.get<Page>(API_ENDPOINTS.EARNINGS.EXPENSES, {
        params: { limit: 100, startDate: since?.toISOString(), cursor },
      });
      all.push(...(response.items ?? []).map(toExpense));
      if (!response.nextCursor) break;
      cursor = response.nextCursor;
    }
    return all;
  },

  /** Money in, dated by the ledger, which is what the summary totals are counted from. */
  getRevenueSince: async (since?: Date): Promise<RevenueEntry[]> => {
    const all: RevenueEntry[] = [];
    let cursor: string | undefined;
    for (let page = 0; page < MAX_PAGES; page++) {
      const response: Page = await apiClient.get<Page>("/transactions", {
        params: { type: "JOB_REVENUE", limit: 50, startDate: since?.toISOString(), cursor },
      });
      all.push(
        ...(response.items ?? []).map((item) => ({
          jobId: item.jobId ? String(item.jobId) : undefined,
          amount: paiseToRupees(Number(item.amount ?? 0)),
          createdAt: String(item.createdAt),
        }))
      );
      if (!response.nextCursor) break;
      cursor = response.nextCursor;
    }
    return all;
  },

  createExpense: async (data: CreateExpenseInput): Promise<ExpenseItem> => {
    // The form collects rupees; the backend requires integer paise.
    const created = await apiClient.post<Record<string, unknown>>(API_ENDPOINTS.EARNINGS.CREATE_EXPENSE, {
      ...data,
      amount: rupeesToPaise(data.amount),
    });
    return toExpense(created);
  },

  /** Completed jobs with per-job money, newest first, back to `since`. */
  getJobsSince: async (since?: Date): Promise<EarningsJobItem[]> => {
    const all: EarningsJobItem[] = [];
    let cursor: string | undefined;
    for (let page = 0; page < MAX_PAGES; page++) {
      const response: Page = await apiClient.get<Page>(API_ENDPOINTS.EARNINGS.JOBS, { params: { limit: 50, cursor } });
      const items = (response.items ?? []).map(toJob);
      all.push(...items);
      const oldest = items.at(-1);
      if (!response.nextCursor || (since && oldest && new Date(oldest.completedAt) < since)) break;
      cursor = response.nextCursor;
    }
    return since ? all.filter((job) => new Date(job.completedAt) >= since) : all;
  },

  deleteExpense: (id: string) => apiClient.delete<unknown>(API_ENDPOINTS.EARNINGS.DELETE_EXPENSE(id)),
};
