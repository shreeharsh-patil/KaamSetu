"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "@/components/icons";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { writeJobDraft } from "@/features/customer/draft-storage";
import { jobsApi } from "@/features/jobs/api";
import { LoadError } from "@/features/jobs/components/load-error";
import { AcceptedPanel, CancelledPanel, ExpiredPanel } from "@/features/jobs/components/matching/outcome-panels";
import { SearchPanel, useCountdown } from "@/features/jobs/components/matching/search-panel";
import { useJobSocket } from "@/features/jobs/use-job-socket";
import { isMatching } from "@/features/jobs/words";
import type { Job, JobStatus } from "@/features/jobs/types";
import { QUERY_KEYS } from "@/lib/api/query-keys";

const ASSIGNED: JobStatus[] = ["ACCEPTED", "EN_ROUTE", "ARRIVED", "IN_PROGRESS", "COMPLETED", "DISPUTED"];
const pollWhileSearching = (status?: JobStatus) => (status && isMatching(status) ? 5000 : false);

export default function JobMatchingPage({ params }: { params: Promise<{ jobId: string }> }) {
  const { jobId } = use(params);
  const router = useRouter();
  const queryClient = useQueryClient();
  const [cancelOpen, setCancelOpen] = useState(false);
  useJobSocket(jobId);

  const job = useQuery({
    queryKey: QUERY_KEYS.JOBS.DETAIL(jobId),
    queryFn: () => jobsApi.getJobById(jobId),
    refetchInterval: (query) => pollWhileSearching(query.state.data?.status),
  });
  const status = useQuery({
    queryKey: ["jobs", jobId, "matching-status"],
    queryFn: () => jobsApi.getJobMatchingStatus(jobId),
    refetchInterval: (query) => pollWhileSearching(query.state.data?.status),
  });
  const seconds = useCountdown(status.data?.matching);

  const cancel = useMutation({
    mutationFn: () => jobsApi.cancelJob(jobId, "Found alternative solution"),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["jobs"] });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.JOBS.DETAIL(jobId) });
      toast.done("Booking cancelled");
      router.push("/customer/jobs");
    },
    onError: () => toast.problem("Could not cancel. Check your connection and try again."),
  });

  if (job.isLoading) {
    return (
      <div className="mx-auto max-w-xl space-y-4" aria-busy="true" aria-label="Loading your search">
        <Skeleton className="h-96 rounded-3xl" />
        <Skeleton className="h-24 rounded-2xl" />
      </div>
    );
  }

  if (!job.data) {
    return (
      <div className="mx-auto max-w-xl space-y-4">
        <LoadError what="this job" onRetry={() => void job.refetch()} />
        <Button asChild variant="secondary">
          <Link href="/customer/jobs">Back to my jobs</Link>
        </Button>
      </div>
    );
  }

  const data = job.data;
  const current = status.data?.status ?? data.status;
  const searching = isMatching(current);

  // Carry everything back into the booking flow, ready to pick a new time.
  const tryAgain = () => {
    const { addressLine, locality } = data.location;
    const line = addressLine.endsWith(`, ${locality}`) ? addressLine.slice(0, -(locality.length + 2)) : addressLine;
    writeJobDraft({
      source: "APP",
      categoryId: data.categoryId,
      category: data.category,
      requiredSkills: data.requiredSkills ?? [],
      title: data.title,
      description: data.description,
      urgency: data.urgency,
      timingOption: "ASAP",
      scheduledAt: "",
      images: data.images,
      locality,
      city: data.location.city,
      addressLine: line,
      state: data.location.state,
      pincode: data.location.pincode,
      latitude: data.location.latitude,
      longitude: data.location.longitude,
      estimatedPrice: data.estimatedPrice,
    });
    router.push("/customer/jobs/new?step=5");
  };

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <Button asChild variant="ghost" size="sm" className="-ml-3">
        <Link href="/customer/jobs">
          <ArrowLeft className="h-4 w-4" />
          My jobs
        </Link>
      </Button>

      {ASSIGNED.includes(current) ? (
        <AcceptedPanel job={data} />
      ) : current === "EXPIRED" ? (
        <ExpiredPanel job={data} reason={status.data?.outcomeReason} onTryAgain={tryAgain} />
      ) : current === "CANCELLED" ? (
        <CancelledPanel />
      ) : (
        <SearchPanel job={data} matching={status.data?.matching} seconds={seconds} />
      )}

      {searching && seconds === 0 && (
        <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-accent p-4">
          <p className="font-semibold">This is taking longer than expected.</p>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              void job.refetch();
              void status.refetch();
            }}
          >
            Check again
          </Button>
        </div>
      )}
      {searching && status.isError && (
        <LoadError what="the search progress" onRetry={() => void status.refetch()} />
      )}

      <RequestSummary job={data} />

      {searching && (
        <>
          <p className="text-muted-foreground">
            You can leave this screen and the search carries on. You can cancel while we look.
          </p>
          <Button variant="outline" className="w-full text-destructive" onClick={() => setCancelOpen(true)}>
            Cancel this booking
          </Button>
        </>
      )}

      <ConfirmDialog
        isOpen={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={() => cancel.mutateAsync().then(() => undefined, () => undefined)}
        title="Cancel this booking?"
        description="We will stop asking people to take your job."
        confirmLabel="Cancel booking"
        cancelLabel="Keep looking"
        variant="destructive"
      />
    </div>
  );
}

function RequestSummary({ job }: { job: Job }) {
  return (
    <div className="border-y border-border py-4">
      <h2 className="text-lg font-bold">{job.title}</h2>
      <p className="mt-1 text-muted-foreground">
        {job.category} at {job.location.addressLine}
        {job.urgency === "EMERGENCY" && <span className="font-semibold text-destructive">. Marked as an emergency.</span>}
      </p>
    </div>
  );
}
