"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { Search } from "@/components/icons";
import { StatusBadge } from "@/components/shared/status-badge";
import { ToolArt } from "@/components/three/tool-art";
import { spring, Stagger, StaggerItem } from "@/components/motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageTitle } from "@/components/ui/panel";
import { Skeleton } from "@/components/ui/skeleton";
import type { Job } from "@/features/jobs/types";
import { WORKER_KEYS, workersApi } from "@/features/workers/api";
import { errorMessage, formatWhen, jobTrade } from "@/features/workers/components/format";
import { Empty, Problem } from "@/features/workers/components/states";
import { ACTIVE_STATUSES } from "@/features/workers/components/use-advance-job";
import { formatMoney } from "@/lib/money/format-money";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "ACTIVE", label: "To do" },
  { id: "COMPLETED", label: "Done" },
  { id: "ALL", label: "All" },
] as const;
type Tab = (typeof TABS)[number]["id"];

function inTab(job: Job, tab: Tab) {
  if (tab === "ALL") return true;
  if (tab === "COMPLETED") return job.status === "COMPLETED";
  return ACTIVE_STATUSES.includes(job.status) || job.status === "DISPUTED";
}

export default function WorkerJobsHistoryPage() {
  const [tab, setTab] = useState<Tab>("ACTIVE");
  const [search, setSearch] = useState("");
  const jobs = useQuery({ queryKey: WORKER_KEYS.jobs, queryFn: workersApi.jobs });

  const needle = search.trim().toLowerCase();
  const shown = (jobs.data ?? []).filter(
    (job) =>
      inTab(job, tab) &&
      (!needle || [job.title, job.customer.name, job.location.locality, job.location.city].some((v) => v.toLowerCase().includes(needle)))
  );

  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle title="Jobs">
        <Button asChild variant="outline">
          <Link href="/worker/schedule">My week</Link>
        </Button>
      </PageTitle>

      <div role="group" aria-label="Which jobs" className="grid grid-cols-3 rounded-full bg-secondary p-1">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={tab === item.id}
            onClick={() => setTab(item.id)}
            className={cn("relative min-h-[48px] rounded-full text-lg font-bold", tab === item.id ? "text-primary-foreground" : "text-foreground")}
          >
            {tab === item.id && <motion.span layoutId="job-tab" transition={spring} className="absolute inset-0 rounded-full bg-primary" />}
            <span className="relative">{item.label}</span>
          </button>
        ))}
      </div>

      {(jobs.data?.length ?? 0) > 5 && (
        <div className="mt-3">
          <Input
            aria-label="Search jobs"
            placeholder="Search by job, name or area"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            leftIcon={<Search className="h-5 w-5" />}
          />
        </div>
      )}

      <div className="mt-4">
        {jobs.isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-24 rounded-2xl" />
            ))}
          </div>
        ) : jobs.error ? (
          <Problem title="Could not load your jobs" detail={errorMessage(jobs.error, "Check your network.")} onRetry={() => jobs.refetch()} />
        ) : shown.length === 0 ? (
          <Empty
            art={<ToolArt trade="general-handyman" className="h-28 w-28" sizes="112px" />}
            title={needle ? "Nothing matches that search" : tab === "COMPLETED" ? "No finished jobs yet" : "No jobs to do"}
            detail={needle ? "Try a shorter word." : "Accept an offer and it shows up here."}
          >
            {!needle && (
              <Button asChild>
                <Link href="/worker/offers">See offers</Link>
              </Button>
            )}
          </Empty>
        ) : (
          <Stagger key={tab} className="divide-y divide-border border-y border-border">
            {shown.map((job) => (
              <StaggerItem key={job.id}>
                <Link href={`/worker/jobs/${job.id}`} className="flex items-center gap-4 py-4 active:bg-foreground/[0.04]">
                  <ToolArt trade={jobTrade(job.category, job.title)} className="h-16 w-16 shrink-0" sizes="64px" />
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 text-lg font-bold leading-snug">{job.title}</span>
                    <span className="block font-semibold">{formatWhen(job.preferredTime)}</span>
                    <span className="block truncate text-muted-foreground">{job.location.locality}</span>
                    <StatusBadge status={job.status} className="mt-1.5" />
                  </span>
                  {job.estimatedPrice ? <span className="shrink-0 font-display text-2xl tabular-nums">{formatMoney(job.estimatedPrice)}</span> : null}
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </div>
    </div>
  );
}
