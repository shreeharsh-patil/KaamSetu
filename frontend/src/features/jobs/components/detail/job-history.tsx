"use client";

import { ChevronDown } from "@/components/icons";
import { Skeleton } from "@/components/ui/skeleton";
import { toActivity } from "../../events";
import { friendlyDateTime } from "../../format";
import type { Job, JobEvent } from "../../types";
import { LoadError } from "../load-error";

export function JobHistory({
  job,
  events,
  isLoading,
  isError,
  onRetry,
}: {
  job: Job;
  events: JobEvent[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}) {
  const entries = toActivity(events, job).reverse();

  return (
    <details className="group rounded-2xl border-2 border-border px-5" open={job.status === "CANCELLED" || job.status === "EXPIRED"}>
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between font-bold [&::-webkit-details-marker]:hidden">
        History of this job
        <ChevronDown className="h-5 w-5 transition-transform group-open:rotate-180" />
      </summary>
      <div className="pb-4">
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-10" />
            <Skeleton className="h-10" />
          </div>
        ) : isError ? (
          <LoadError what="the history" onRetry={onRetry} />
        ) : entries.length === 0 ? (
          <p className="text-muted-foreground">Nothing recorded yet.</p>
        ) : (
          <ol>
            {entries.map((entry) => (
              <li key={entry.id} className="border-t border-border py-3">
                <p className="font-semibold">{entry.text}</p>
                {entry.detail && <p className="text-sm">{entry.detail}</p>}
                <p className="text-sm tabular-nums text-muted-foreground">{friendlyDateTime(entry.at)}</p>
              </li>
            ))}
          </ol>
        )}
      </div>
    </details>
  );
}
