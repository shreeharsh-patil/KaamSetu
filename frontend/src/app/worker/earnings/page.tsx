"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { Plus } from "@/components/icons";
import { CountUp, spring } from "@/components/motion";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { earningsApi } from "@/features/earnings/api";
import { dailyBuckets, daysAgo, monthlyBuckets } from "@/features/earnings/buckets";
import { EarningsChart } from "@/features/earnings/components/earnings-chart";
import { ExpenseSheet } from "@/features/earnings/components/expense-sheet";
import { ExpenseList, JobEarnings } from "@/features/earnings/components/ledger";
import { WeeklyGoal } from "@/features/earnings/components/weekly-goal";
import { EARNINGS_KEYS } from "@/features/earnings/keys";
import type { EarningsPeriod } from "@/features/earnings/types";
import { errorMessage } from "@/features/workers/components/format";
import { Problem } from "@/features/workers/components/states";
import { useWords } from "@/features/workers/components/words";
import { formatMoney } from "@/lib/money/format-money";
import { cn } from "@/lib/utils";

const PERIODS: Array<{ id: EarningsPeriod; label: string; days: number | null }> = [
  { id: "TODAY", label: "Today", days: 1 },
  { id: "WEEK", label: "7 days", days: 7 },
  { id: "MONTH", label: "30 days", days: 30 },
  { id: "CUSTOM", label: "All", days: null },
];

const money = (n: number) => formatMoney(Math.round(n));

function Earnings() {
  const words = useWords();
  const jobId = useSearchParams().get("jobId") ?? undefined;
  const [periodId, setPeriodId] = useState<EarningsPeriod>("WEEK");
  const [adding, setAdding] = useState(Boolean(jobId));
  const period = PERIODS.find((p) => p.id === periodId)!;

  const since = period.days ? daysAgo(period.days - 1) : undefined;
  // Today still draws the last seven days, so the day has something to stand beside.
  const chartDays = period.days ? Math.max(7, period.days) : null;
  const chartSince = chartDays ? daysAgo(chartDays - 1) : undefined;

  const summary = useQuery({
    queryKey: [...EARNINGS_KEYS.all, "summary", periodId],
    queryFn: () => earningsApi.getSummary(since),
    placeholderData: keepPreviousData,
  });
  const records = useQuery({
    queryKey: [...EARNINGS_KEYS.all, "records", chartDays],
    queryFn: async () => {
      const [jobs, revenue, expenses] = await Promise.all([
        earningsApi.getJobsSince(chartSince),
        earningsApi.getRevenueSince(chartSince),
        earningsApi.getExpensesSince(chartSince),
      ]);
      return { jobs, revenue, expenses };
    },
    placeholderData: keepPreviousData,
  });

  const inPeriod = (iso: string) => !since || new Date(iso) >= since;
  const data = summary.data;

  // A job belongs to the day its money was booked, the same rule the totals use.
  const paidOn = new Map(records.data?.revenue.filter((r) => inPeriod(r.createdAt)).map((r) => [r.jobId, r.createdAt]));
  const paidJobs = (records.data?.jobs ?? []).flatMap((job) => {
    const completedAt = paidOn.get(job.id);
    return completedAt ? [{ ...job, completedAt }] : [];
  });

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h1 className="font-display text-4xl sm:text-5xl">Earnings</h1>
        <Button onClick={() => setAdding(true)} leftIcon={<Plus className="h-5 w-5" />}>
          {words("addExpense")}
        </Button>
      </div>

      <div role="group" aria-label="Period" className="mb-4 grid grid-cols-4 rounded-full bg-secondary p-1 sm:max-w-md">
        {PERIODS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={periodId === item.id}
            onClick={() => setPeriodId(item.id)}
            className={cn("relative min-h-[48px] rounded-full font-bold", periodId === item.id ? "text-primary-foreground" : "text-foreground")}
          >
            {periodId === item.id && <motion.span layoutId="period" transition={spring} className="absolute inset-0 rounded-full bg-primary" />}
            <span className="relative">{item.label}</span>
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start">
        <div className="min-w-0 space-y-6">
          {summary.error ? (
            <Problem title="Could not load earnings" detail={errorMessage(summary.error, "Check your network.")} onRetry={() => summary.refetch()} />
          ) : !data ? (
            <Skeleton className="h-52 rounded-3xl" />
          ) : (
            <section aria-label="Totals" className={cn("rounded-3xl bg-enamel p-5 text-white transition-opacity sm:p-7", summary.isPlaceholderData && "opacity-60")}>
              <p className="text-lg font-semibold">You keep</p>
              <p className="font-display text-6xl tabular-nums text-marigold sm:text-7xl">
                <CountUp value={data.netEarnings} format={money} />
              </p>
              <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-white/20 pt-4">
                <div>
                  <dt className="text-white/80">Earned</dt>
                  <dd className="text-2xl font-bold tabular-nums">{money(data.grossRevenue)}</dd>
                </div>
                <div>
                  <dt className="text-white/80">Spent</dt>
                  <dd className="text-2xl font-bold tabular-nums">{money(data.expenses)}</dd>
                </div>
              </dl>
              {records.data && (
                <p className="mt-3 text-white/80">
                  From {paidJobs.length} {paidJobs.length === 1 ? "job" : "jobs"}
                </p>
              )}
            </section>
          )}

          {records.error ? (
            <Problem title="Could not load your history" detail={errorMessage(records.error, "Check your network.")} onRetry={() => records.refetch()} />
          ) : !records.data ? (
            <Skeleton className="h-80 rounded-2xl" />
          ) : (
            <EarningsChart
              title={chartDays === null ? "By month" : `Last ${chartDays} days`}
              buckets={
                chartDays === null
                  ? monthlyBuckets(records.data.revenue, records.data.expenses)
                  : dailyBuckets(chartDays, records.data.revenue, records.data.expenses)
              }
            />
          )}
        </div>

        <div className="min-w-0 space-y-6">
          <WeeklyGoal />
          {!records.data ? (
            !records.error && <Skeleton className="h-48 rounded-2xl" />
          ) : (
            <>
              <JobEarnings jobs={paidJobs} />
              <ExpenseList expenses={records.data.expenses.filter((e) => inPeriod(e.createdAt))} onAdd={() => setAdding(true)} />
            </>
          )}
        </div>
      </div>

      <ExpenseSheet open={adding} onOpenChange={setAdding} jobId={jobId} />
    </div>
  );
}

export default function WorkerEarningsPage() {
  return (
    <Suspense fallback={<Skeleton className="mx-auto h-64 max-w-5xl rounded-3xl" />}>
      <Earnings />
    </Suspense>
  );
}
