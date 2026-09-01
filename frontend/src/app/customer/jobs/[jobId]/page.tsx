"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "@/components/icons";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { disputesApi, DISPUTE_KEYS, isOpenDispute } from "@/features/disputes/api";
import { DisputeSummary } from "@/features/disputes/components/dispute-status";
import { ReportProblemDialog } from "@/features/disputes/components/report-problem-dialog";
import { jobsApi } from "@/features/jobs/api";
import { DoneActions } from "@/features/jobs/components/detail/done-actions";
import { JobFacts } from "@/features/jobs/components/detail/job-facts";
import { JobHero } from "@/features/jobs/components/detail/job-hero";
import { JobHistory } from "@/features/jobs/components/detail/job-history";
import { JobJourney } from "@/features/jobs/components/detail/job-journey";
import { WorkerBlock } from "@/features/jobs/components/detail/worker-block";
import { LoadError } from "@/features/jobs/components/load-error";
import { useJobSocket } from "@/features/jobs/use-job-socket";
import { LIVE_STATUSES, firstName, isMatching } from "@/features/jobs/words";
import { ApiError } from "@/lib/api/errors";
import { QUERY_KEYS } from "@/lib/api/query-keys";

export default function CustomerJobDetailPage({ params }: { params: Promise<{ jobId: string }> }) {
  const { jobId } = use(params);
  const queryClient = useQueryClient();
  const [cancelOpen, setCancelOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  useJobSocket(jobId);

  const query = useQuery({
    queryKey: QUERY_KEYS.JOBS.DETAIL(jobId),
    queryFn: () => jobsApi.getJobById(jobId),
    refetchInterval: (state) => {
      const status = state.state.data?.status;
      return status && (LIVE_STATUSES.includes(status) || isMatching(status)) ? 4000 : false;
    },
  });
  const job = query.data;
  // The status is part of the key so a change of state brings the new history.
  const events = useQuery({
    queryKey: ["jobs", jobId, "events", job?.status],
    queryFn: () => jobsApi.getJobEvents(jobId),
    enabled: Boolean(job),
    placeholderData: (previous) => previous,
  });
  const disputes = useQuery({
    queryKey: DISPUTE_KEYS.forJob(jobId),
    queryFn: () => disputesApi.mine({ jobId }),
    enabled: Boolean(job?.worker),
  });

  const cancel = useMutation({
    mutationFn: () => jobsApi.cancelJob(jobId, "Cancelled by customer"),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["jobs"] });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.JOBS.DETAIL(jobId) });
      toast.done("Booking cancelled");
    },
    onError: () => toast.problem("Could not cancel. Check your connection and try again."),
  });

  if (query.isLoading) {
    return (
      <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[minmax(0,1fr)_340px]" aria-busy="true" aria-label="Loading the job">
        <div className="space-y-6">
          <Skeleton className="h-52 rounded-3xl" />
          <Skeleton className="h-72 rounded-2xl" />
        </div>
        <Skeleton className="h-56 rounded-2xl" />
      </div>
    );
  }

  if (!job) {
    const missing = query.error instanceof ApiError && [400, 403, 404].includes(query.error.status);
    return (
      <div className="mx-auto max-w-xl space-y-4">
        {missing ? (
          <div className="rounded-3xl bg-card p-8">
            <h1 className="font-display text-3xl">We cannot find that job</h1>
            <p className="mt-2 text-muted-foreground">It may have been removed, or it belongs to another account.</p>
          </div>
        ) : (
          <LoadError what="this job" onRetry={() => void query.refetch()} />
        )}
        <Button asChild>
          <Link href="/customer/jobs">Back to my jobs</Link>
        </Button>
      </div>
    );
  }

  const cancellable = isMatching(job.status) || LIVE_STATUSES.includes(job.status);
  // While matching, nobody has the job yet, whatever the record says.
  const assigned = Boolean(job.worker) && !isMatching(job.status);
  const items = disputes.data?.items ?? [];
  const reportable = assigned && job.status !== "CANCELLED" && !items.some(isOpenDispute);
  const name = firstName(job.worker?.name);

  return (
    <div className="mx-auto max-w-5xl">
      <Button asChild variant="ghost" size="sm" className="-ml-3 mb-3">
        <Link href="/customer/jobs">
          <ArrowLeft className="h-4 w-4" />
          My jobs
        </Link>
      </Button>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <div className="min-w-0 lg:col-start-1">
          <JobHero job={job} />
        </div>

        <div className="space-y-4 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          {job.status === "COMPLETED" && <DoneActions job={job} />}
          {assigned && <WorkerBlock job={job} />}
        </div>

        <div className="min-w-0 space-y-8 lg:col-start-1">
          {items.length > 0 && (
            <section aria-label="Reported problems" className="space-y-5 rounded-2xl border-2 border-destructive p-5">
              {items.map((dispute) => (
                <DisputeSummary key={dispute.id} dispute={dispute} />
              ))}
            </section>
          )}

          <JobJourney job={job} events={events.data ?? []} />
          <JobFacts job={job} />
          <JobHistory
            job={job}
            events={events.data ?? []}
            isLoading={events.isLoading}
            isError={events.isError}
            onRetry={() => void events.refetch()}
          />

          {(reportable || cancellable) && (
            <div className="flex flex-col gap-2 sm:flex-row">
              {reportable && (
                <Button variant="secondary" onClick={() => setReportOpen(true)}>
                  Report a problem
                </Button>
              )}
              {cancellable && (
                <Button variant="outline" className="text-destructive" onClick={() => setCancelOpen(true)}>
                  Cancel this booking
                </Button>
              )}
            </div>
          )}
        </div>
      </div>

      <ReportProblemDialog
        jobId={job.id}
        open={reportOpen}
        onOpenChange={setReportOpen}
        pausesJob={LIVE_STATUSES.includes(job.status)}
      />
      <ConfirmDialog
        isOpen={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={() => cancel.mutateAsync().then(() => undefined, () => undefined)}
        title="Cancel this booking?"
        description={
          job.status === "EN_ROUTE" || job.status === "ARRIVED" || job.status === "IN_PROGRESS"
            ? `${name || "Your worker"} has already set out for this job. Call or message them first if you can.`
            : "This cannot be undone. You can always book again."
        }
        confirmLabel="Cancel booking"
        cancelLabel="Keep it"
        variant="destructive"
      />
    </div>
  );
}
