"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle } from "@/components/icons";
import { StatusBadge } from "@/components/shared/status-badge";
import { Stagger, StaggerItem } from "@/components/motion";
import { Button } from "@/components/ui/button";
import { PageTitle } from "@/components/ui/panel";
import { Skeleton } from "@/components/ui/skeleton";
import type { Job } from "@/features/jobs/types";
import { WORKER_KEYS, workersApi } from "@/features/workers/api";
import { dayOffset, errorMessage, formatDay, formatPlace, formatTime } from "@/features/workers/components/format";
import { Empty, Problem } from "@/features/workers/components/states";
import { ACTIVE_STATUSES } from "@/features/workers/components/use-advance-job";
import { cn } from "@/lib/utils";

const HOUR = 60 * 60 * 1000;

/** Jobs booked less than an hour apart. Jobs carry no length, so nearness is all we can honestly say. */
function findClashes(jobs: Job[]): Map<string, Job> {
  const clashes = new Map<string, Job>();
  jobs.forEach((job, i) => {
    for (const next of jobs.slice(i + 1)) {
      if (new Date(next.preferredTime).getTime() - new Date(job.preferredTime).getTime() >= HOUR) break;
      clashes.set(job.id, next);
      clashes.set(next.id, job);
    }
  });
  return clashes;
}

function Entry({ job, clash, showDay }: { job: Job; clash?: Job; showDay?: boolean }) {
  const [time, half] = formatTime(job.preferredTime).split(/\s+/);
  return (
    <Link href={`/worker/jobs/${job.id}`} className="flex gap-3 active:opacity-80">
      <span className="w-[4.5rem] shrink-0 pt-3 text-right">
        <span className="block font-display text-2xl leading-none tabular-nums">{time}</span>
        <span className="block text-sm text-muted-foreground">{half}</span>
      </span>
      <span className={cn("min-w-0 flex-1 rounded-2xl border-2 bg-card p-4", clash ? "border-rani" : "border-transparent")}>
        {showDay && <span className="block text-sm font-bold">{formatDay(job.preferredTime)}</span>}
        <span className="block text-lg font-bold leading-snug">{job.title}</span>
        <span className="block text-muted-foreground">
          {formatPlace(job.location)}
        </span>
        <StatusBadge status={job.status} className="mt-2" />
        {clash && (
          <span className="mt-2 flex items-start gap-2 text-sm font-bold text-destructive">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            Less than an hour from {clash.title}, {formatTime(clash.preferredTime)}
          </span>
        )}
      </span>
    </Link>
  );
}

export default function WorkerSchedulePage() {
  const jobs = useQuery({ queryKey: WORKER_KEYS.jobs, queryFn: workersApi.jobs });

  const booked = (jobs.data ?? [])
    .filter((job) => ACTIVE_STATUSES.includes(job.status))
    .sort((a, b) => new Date(a.preferredTime).getTime() - new Date(b.preferredTime).getTime());
  const clashes = findClashes(booked);

  const past = booked.filter((job) => dayOffset(job.preferredTime) < 0);
  const later = booked.filter((job) => dayOffset(job.preferredTime) > 6);
  const days = Array.from({ length: 7 }, (_, offset) => {
    const date = new Date();
    date.setDate(date.getDate() + offset);
    return { offset, date, jobs: booked.filter((job) => dayOffset(job.preferredTime) === offset) };
  });

  const list = (items: Job[], showDay = false) => (
    <Stagger className="space-y-3">
      {items.map((job) => (
        <StaggerItem key={job.id}>
          <Entry job={job} clash={clashes.get(job.id)} showDay={showDay} />
        </StaggerItem>
      ))}
    </Stagger>
  );

  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle title="My week" />

      {jobs.isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-20 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
        </div>
      ) : jobs.error ? (
        <Problem title="Could not load your week" detail={errorMessage(jobs.error, "Check your network.")} onRetry={() => jobs.refetch()} />
      ) : (
        <>
          <nav aria-label="Next seven days" className="grid grid-cols-7 gap-1">
            {days.map((day) => (
              <a
                key={day.offset}
                href={`#day-${day.offset}`}
                aria-label={`${formatDay(day.date)}, ${day.jobs.length} ${day.jobs.length === 1 ? "job" : "jobs"}`}
                className={cn(
                  "flex min-h-[76px] flex-col items-center justify-center rounded-2xl",
                  day.jobs.length > 0 ? "bg-enamel text-white" : "bg-card"
                )}
              >
                <span className="text-xs font-semibold">{day.date.toLocaleDateString("en-IN", { weekday: "short" })}</span>
                <span className="font-display text-xl tabular-nums">{day.date.getDate()}</span>
                <span className="mt-1 flex h-2 gap-0.5" aria-hidden>
                  {day.jobs.slice(0, 3).map((job) => (
                    <span key={job.id} className={cn("h-2 w-2 rounded-full", clashes.has(job.id) ? "bg-rani ring-1 ring-white" : "bg-marigold")} />
                  ))}
                </span>
              </a>
            ))}
          </nav>

          {booked.length === 0 && (
            <Empty className="mt-6" title="Nothing booked" detail="Jobs you accept are placed here on the day the customer asked for.">
              <Button asChild>
                <Link href="/worker/offers">See offers</Link>
              </Button>
            </Empty>
          )}

          {past.length > 0 && (
            <section className="mt-6">
              <h2 className="mb-3 text-xl font-bold text-destructive">Past their time, not finished</h2>
              {list(past, true)}
            </section>
          )}

          {booked.length > 0 &&
            days.map((day) => (
              <section key={day.offset} id={`day-${day.offset}`} className="mt-6">
                <h2 className="mb-3 border-b border-border pb-2 text-xl font-bold">
                  {formatDay(day.date)}
                  {day.jobs.length === 0 && <span className="ml-3 text-base font-medium text-muted-foreground">Free</span>}
                </h2>
                {day.jobs.length > 0 && list(day.jobs)}
              </section>
            ))}

          {later.length > 0 && (
            <section className="mt-8">
              <h2 className="mb-3 border-b border-border pb-2 text-xl font-bold">Later</h2>
              {list(later, true)}
            </section>
          )}
        </>
      )}
    </div>
  );
}
