"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/components/ui/toast";
import { jobsApi } from "@/features/jobs/api";
import type { Job, JobStatus } from "@/features/jobs/types";
import { QUERY_KEYS } from "@/lib/api/query-keys";
import { errorMessage } from "./format";
import type { Word } from "./words";

export type JobAction = "start-travel" | "arrive" | "start" | "complete";

export const NEXT_STEP: Partial<Record<JobStatus, { action: JobAction; word: Word; done: string }>> = {
  ACCEPTED: { action: "start-travel", word: "startTravel", done: "Customer told you are on the way" },
  EN_ROUTE: { action: "arrive", word: "arrive", done: "Marked as arrived" },
  ARRIVED: { action: "start", word: "startWork", done: "Work started" },
  IN_PROGRESS: { action: "complete", word: "complete", done: "Job done" },
};

export const ACTIVE_STATUSES: JobStatus[] = ["ACCEPTED", "EN_ROUTE", "ARRIVED", "IN_PROGRESS"];

/** The job to act on now: furthest along first, then the soonest booked time. */
export function currentJob(jobs: Job[]): Job | undefined {
  return jobs
    .filter((job) => ACTIVE_STATUSES.includes(job.status))
    .sort(
      (a, b) =>
        ACTIVE_STATUSES.indexOf(b.status) - ACTIVE_STATUSES.indexOf(a.status) ||
        new Date(a.preferredTime).getTime() - new Date(b.preferredTime).getTime()
    )[0];
}

export function useAdvanceJob(jobId: string) {
  const queryClient = useQueryClient();
  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.JOBS.all });
    queryClient.invalidateQueries({ queryKey: ["worker"] });
  };
  return useMutation({
    mutationFn: ({ action }: { action: JobAction; done: string }) => jobsApi.advanceJobState(jobId, action),
    onSuccess: (job, { done }) => {
      queryClient.setQueryData(QUERY_KEYS.JOBS.DETAIL(jobId), job);
      toast.done(done);
      refresh();
    },
    onError: (error) => {
      toast.problem(errorMessage(error, "Could not update the job. Check your network and try again."));
      refresh();
    },
  });
}
