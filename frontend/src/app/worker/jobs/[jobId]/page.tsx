"use client";

import { use, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { JobTimeline } from "@/components/shared/job-timeline";
import { StatusBadge } from "@/components/shared/status-badge";
import { ToolArt } from "@/components/three/tool-art";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ExpenseSheet } from "@/features/earnings/components/expense-sheet";
import { jobsApi } from "@/features/jobs/api";
import type { Job } from "@/features/jobs/types";
import { errorMessage, formatWhen, jobTrade } from "@/features/workers/components/format";
import { ContactRow } from "@/features/workers/components/job/contact-row";
import { RateCustomer } from "@/features/workers/components/job/rate-customer";
import { StepTimes } from "@/features/workers/components/job/step-times";
import { BackLink, Problem } from "@/features/workers/components/states";
import { NEXT_STEP, useAdvanceJob } from "@/features/workers/components/use-advance-job";
import { useWords } from "@/features/workers/components/words";
import { QUERY_KEYS } from "@/lib/api/query-keys";
import { formatMoney } from "@/lib/money/format-money";

const HINTS: Partial<Record<Job["status"], string>> = {
  ACCEPTED: "When you leave for the job, tap below so the customer knows.",
  EN_ROUTE: "Tap below when you reach the door.",
  ARRIVED: "Agree the work with the customer, then start.",
  IN_PROGRESS: "Show the customer the finished work before you close the job.",
};

function DonePanel({ job }: { job: Job }) {
  const words = useWords();
  const [addingExpense, setAddingExpense] = useState(false);
  const [rating, setRating] = useState(false);
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="rounded-3xl bg-marigold p-5 text-ink sm:p-7">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-xl font-bold">Job done</p>
          {job.estimatedPrice ? <p className="font-display text-6xl tabular-nums">{formatMoney(job.estimatedPrice)}</p> : null}
        </div>
        <ToolArt trade={jobTrade(job.category, job.title)} className="h-24 w-24" sizes="96px" />
      </div>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <Button className="bg-ink text-white hover:bg-enamel-deep" onClick={() => setAddingExpense(true)}>
          {words("addExpense")}
        </Button>
        <Button variant="outline" className="border-ink/30 text-ink hover:border-ink" onClick={() => setRating(true)}>
          Rate customer
        </Button>
      </div>
      <ExpenseSheet open={addingExpense} onOpenChange={setAddingExpense} jobId={job.id} />
      <RateCustomer jobId={job.id} open={rating} onOpenChange={setRating} />
    </motion.div>
  );
}

function Runner({ job }: { job: Job }) {
  const words = useWords();
  const advance = useAdvanceJob(job.id);
  const [confirming, setConfirming] = useState(false);
  const step = NEXT_STEP[job.status];
  const live = Boolean(step);

  return (
    <div className="mx-auto max-w-2xl">
      <BackLink href="/worker/jobs">All jobs</BackLink>

      <div className="mt-2">
        <StatusBadge status={job.status} />
      </div>
      <h1 className="mt-2 text-3xl font-bold leading-tight tracking-tight">{job.title}</h1>
      <p className="mt-1 text-lg text-muted-foreground">{formatWhen(job.preferredTime)}</p>

      <div className="mt-5">
        <JobTimeline status={job.status} />
        <StepTimes jobId={job.id} status={job.status} />
      </div>

      <div className="mt-6 space-y-6">
        {job.status === "COMPLETED" && <DonePanel job={job} />}
        {live && <ContactRow job={job} />}

        <dl className="divide-y divide-border border-y border-border">
          <div className="py-4">
            <dt className="text-sm text-muted-foreground">Address</dt>
            <dd className="mt-1 text-xl font-bold leading-snug">
              {job.location.addressLine || job.location.locality}
              <span className="block text-base font-medium">
                {job.location.city} {job.location.pincode}
              </span>
            </dd>
          </div>
          <div className="py-4">
            <dt className="text-sm text-muted-foreground">Customer</dt>
            <dd className="mt-1 text-xl font-bold">{job.customer.name}</dd>
          </div>
          {job.description && (
            <div className="py-4">
              <dt className="text-sm text-muted-foreground">The problem</dt>
              <dd className="mt-1 whitespace-pre-wrap text-lg">{job.description}</dd>
            </div>
          )}
          {job.estimatedPrice && job.status !== "COMPLETED" ? (
            <div className="flex items-baseline justify-between gap-3 py-4">
              <dt className="text-muted-foreground">Pay</dt>
              <dd className="font-display text-3xl tabular-nums">{formatMoney(job.estimatedPrice)}</dd>
            </div>
          ) : null}
        </dl>
      </div>

      {step && (
        <div className="sticky bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-20 -mx-4 mt-4 bg-background px-4 pb-3 pt-3 md:bottom-0">
          <p className="mb-2 text-center text-sm font-medium text-muted-foreground">{HINTS[job.status]}</p>
          <Button
            variant={step.action === "complete" ? "accent" : "default"}
            className="h-[72px] w-full text-2xl font-extrabold"
            isLoading={advance.isPending}
            onClick={() => (step.action === "complete" ? setConfirming(true) : advance.mutate(step))}
          >
            {words(step.word)}
          </Button>
        </div>
      )}

      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Is the work finished?"
        description="The customer will be told the job is complete. You can't undo this."
        confirmText={words("complete")}
        cancelText="Not yet"
        onConfirm={() => {
          setConfirming(false);
          advance.mutate({ action: "complete", done: "Job done" });
        }}
      />
    </div>
  );
}

export default function WorkerActiveJobPage({ params }: { params: Promise<{ jobId: string }> }) {
  const { jobId } = use(params);
  const job = useQuery({ queryKey: QUERY_KEYS.JOBS.DETAIL(jobId), queryFn: () => jobsApi.getJobById(jobId), refetchInterval: 4000 });

  if (job.data) return <Runner job={job.data} />;
  if (job.isLoading) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-12 rounded-full" />
        <Skeleton className="h-20 rounded-2xl" />
        <Skeleton className="h-48 rounded-2xl" />
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-2xl">
      <BackLink href="/worker/jobs">All jobs</BackLink>
      <Problem title="Could not open this job" detail={errorMessage(job.error, "It may have been cancelled.")} onRetry={() => job.refetch()} />
    </div>
  );
}
