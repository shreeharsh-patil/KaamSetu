"use client";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatMoneyFromPaise } from "@/lib/money/format-money";
import type { AdminStats } from "../types";

const n = (value: number) => value.toLocaleString("en-IN");

/** Share of workers who are verified, drawn as one meter on a lighter step of its own hue. */
function VerifiedMeter({ verified, total }: { verified: number; total: number }) {
  const share = total > 0 ? Math.round((verified / total) * 100) : 0;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="font-bold">Workers verified</h3>
        <p className="tabular-nums text-muted-foreground">
          {n(verified)} of {n(total)}
        </p>
      </div>
      <p className="mt-1 font-display text-5xl tabular-nums">{share}%</p>
      <div
        role="meter"
        aria-label="Workers verified"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={verified}
        aria-valuetext={`${verified} of ${total}`}
        title={`${n(verified)} verified, ${n(total - verified)} not verified`}
        className="mt-3 h-3 overflow-hidden rounded-full bg-[#CDEBDC] dark:bg-[#1B4D3F]"
      >
        <div
          className="h-full origin-left rounded-full bg-[#0B7A5C] transition-transform duration-500 ease-settle dark:bg-[#35C796]"
          style={{ transform: `scaleX(${total > 0 ? verified / total : 0})` }}
        />
      </div>
    </div>
  );
}

export function PlatformNumbers({ stats, failed, onRetry }: { stats?: AdminStats; failed: boolean; onRetry: () => void }) {
  if (failed) {
    return (
      <div role="alert" className="mt-6 rounded-2xl bg-card p-5">
        <p className="font-semibold">Platform numbers did not load.</p>
        <Button className="mt-3" size="sm" onClick={onRetry}>
          Try again
        </Button>
      </div>
    );
  }
  if (!stats) {
    return (
      <div aria-busy="true" className="mt-6 grid gap-4 lg:grid-cols-5">
        <Skeleton className="h-48 rounded-2xl lg:col-span-2" />
        <Skeleton className="h-48 rounded-2xl lg:col-span-3" />
      </div>
    );
  }

  const figures: Array<[string, string]> = [
    ["Accounts", n(stats.totalUsers)],
    ["Jobs under way or waiting", n(stats.activeJobs)],
    ["Jobs completed", n(stats.completedJobs)],
    ["Job revenue recorded", formatMoneyFromPaise(stats.platformGmv)],
  ];

  return (
    <section aria-labelledby="numbers-title" className="mt-8">
      <h2 id="numbers-title" className="mb-3 text-2xl font-bold tracking-tight">
        The platform today
      </h2>
      <div className="grid gap-4 lg:grid-cols-5">
        <div className="rounded-2xl bg-card p-5 lg:col-span-2">
          <VerifiedMeter verified={stats.verifiedWorkers} total={stats.totalWorkers} />
        </div>
        <dl className="divide-y divide-border rounded-2xl bg-card px-5 lg:col-span-3">
          {figures.map(([label, value]) => (
            <div key={label} className="flex items-baseline justify-between gap-4 py-3">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="font-display text-2xl tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
