"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { Search } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageTitle } from "@/components/ui/panel";
import { jobsApi } from "@/features/jobs/api";
import { JobRow, JobRowsSkeleton, bookAgainHref } from "@/features/jobs/components/job-row";
import { LoadError } from "@/features/jobs/components/load-error";
import { monthLabel } from "@/features/jobs/format";
import { isActive } from "@/features/jobs/words";
import type { Job } from "@/features/jobs/types";
import { useTranslation } from "@/lib/i18n/i18n-context";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "all", label: "All", test: () => true, empty: "You have not booked anything yet." },
  { id: "active", label: "Active", test: (j: Job) => isActive(j.status), empty: "Nothing is under way right now." },
  { id: "done", label: "Done", test: (j: Job) => j.status === "COMPLETED", empty: "No finished jobs yet." },
  {
    id: "cancelled",
    label: "Not done",
    test: (j: Job) => j.status === "CANCELLED" || j.status === "EXPIRED",
    empty: "No cancelled or unanswered jobs.",
  },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function CustomerJobsPage() {
  const { t } = useTranslation();
  const [tab, setTab] = useState<TabId>("all");
  const [search, setSearch] = useState("");
  const jobs = useQuery({ queryKey: ["jobs", "list", { role: "customer" }], queryFn: jobsApi.getAllJobs });

  const all = jobs.data ?? [];
  const current = TABS.find((item) => item.id === tab)!;
  const needle = search.trim().toLowerCase();
  const shown = all.filter(
    (job) =>
      current.test(job) &&
      (!needle ||
        [job.title, job.category, job.location.addressLine, job.worker?.name ?? ""].some((value) =>
          value.toLowerCase().includes(needle)
        ))
  );

  const months: { label: string; jobs: Job[] }[] = [];
  for (const job of shown) {
    const label = monthLabel(job.createdAt);
    const last = months.at(-1);
    if (last?.label === label) last.jobs.push(job);
    else months.push({ label, jobs: [job] });
  }

  return (
    <div className="mx-auto max-w-4xl">
      <PageTitle title={t("customer.myJobs", "My jobs")}>
        <Button asChild>
          <Link href="/customer/jobs/new">Book a job</Link>
        </Button>
      </PageTitle>

      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div role="tablist" aria-label="Filter jobs" className="flex rounded-full bg-muted p-1">
          {TABS.map((item) => {
            const count = all.filter(item.test).length;
            const selected = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setTab(item.id)}
                className={cn(
                  "relative min-h-touch flex-1 whitespace-nowrap rounded-full px-2 text-sm font-semibold md:px-4",
                  selected ? "text-background" : "text-muted-foreground"
                )}
              >
                {selected && <motion.span layoutId="job-tab" className="absolute inset-0 rounded-full bg-foreground" />}
                <span className="relative">
                  {item.label}
                  {jobs.data && <span className="ml-1.5 tabular-nums opacity-70">{count}</span>}
                </span>
              </button>
            );
          })}
        </div>
        <div className="flex-1">
          <Input
            type="search"
            aria-label="Search your jobs"
            placeholder="Search by job, address or worker"
            leftIcon={<Search className="h-5 w-5" />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="mt-6">
        {jobs.isLoading ? (
          <JobRowsSkeleton rows={6} />
        ) : jobs.isError ? (
          <LoadError what="your jobs" onRetry={() => void jobs.refetch()} />
        ) : shown.length === 0 ? (
          <div className="rounded-3xl bg-card p-8">
            <p className="text-xl font-bold">{needle ? `Nothing matches "${search.trim()}"` : current.empty}</p>
            {needle ? (
              <Button variant="secondary" className="mt-4" onClick={() => setSearch("")}>
                Clear the search
              </Button>
            ) : (
              <Button asChild className="mt-4">
                <Link href="/customer/jobs/new">Book a job</Link>
              </Button>
            )}
          </div>
        ) : (
          months.map((month) => (
            <section key={month.label} className="mb-6">
              <h2 className="border-b-2 border-foreground pb-2 text-lg font-bold">{month.label}</h2>
              <ul>
                {month.jobs.map((job) => (
                  <JobRow
                    key={job.id}
                    job={job}
                    action={
                      !isActive(job.status) && (
                        <Button asChild variant="outline" size="sm" className="hidden shrink-0 sm:inline-flex">
                          <Link href={bookAgainHref(job)}>Book again</Link>
                        </Button>
                      )
                    }
                  />
                ))}
              </ul>
            </section>
          ))
        )}
      </div>
    </div>
  );
}
