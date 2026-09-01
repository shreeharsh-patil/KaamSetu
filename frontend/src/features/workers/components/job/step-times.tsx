"use client";

import { useQuery } from "@tanstack/react-query";
import type { JobStatus } from "@/features/jobs/types";
import { apiClient } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { formatTime } from "../format";

const STEPS: Record<string, string> = {
  OFFER_ACCEPTED: "Accepted",
  TRAVEL_STARTED: "Set off",
  WORKER_ARRIVED: "Arrived",
  JOB_STARTED: "Started",
  JOB_COMPLETED: "Finished",
};

/** When each step happened, from the job's event log. Extra detail, so it stays quiet if it fails. */
export function StepTimes({ jobId, status }: { jobId: string; status: JobStatus }) {
  const events = useQuery({
    queryKey: ["jobs", "events", jobId, status],
    queryFn: () => apiClient.get<{ events: Array<{ id: string; eventType: string; createdAt: string }> }>(API_ENDPOINTS.JOBS.EVENTS(jobId)),
  });
  const done = events.data?.events.filter((event) => STEPS[event.eventType]) ?? [];
  if (done.length === 0) return null;
  return (
    <dl className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm">
      {done.map((event) => (
        <div key={event.id} className="flex gap-1.5">
          <dt className="text-muted-foreground">{STEPS[event.eventType]}</dt>
          <dd className="font-bold tabular-nums">{formatTime(event.createdAt)}</dd>
        </div>
      ))}
    </dl>
  );
}
