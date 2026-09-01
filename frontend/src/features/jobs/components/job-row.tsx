import Link from "next/link";
import type { ReactNode } from "react";
import { ToolArt } from "@/components/three/tool-art";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatINR } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { friendlyDay } from "../format";
import { isMatching, jobHref } from "../words";
import type { Job } from "../types";

/** One job as a list row: the tool, what it was, when, and where it stands. */
export function JobRow({ job, action }: { job: Job; action?: ReactNode }) {
  return (
    <li className="flex items-center gap-3 border-b border-border py-4 last:border-b-0">
      <Link href={jobHref(job)} className="flex min-w-0 flex-1 items-center gap-3 rounded-lg sm:gap-4">
        <ToolArt trade={job.categorySlug || job.category} className="h-14 w-14 shrink-0" sizes="56px" />
        <span className="min-w-0 flex-1">
          <span className="line-clamp-2 font-semibold leading-snug">{job.title}</span>
          <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            <StatusBadge status={job.status} />
            <span className="tabular-nums">{friendlyDay(job.createdAt)}</span>
            {job.worker && !isMatching(job.status) && <span className="truncate">{job.worker.name}</span>}
            {job.estimatedPrice ? (
              <span className="font-semibold tabular-nums text-foreground">{formatINR(job.estimatedPrice)}</span>
            ) : null}
          </span>
        </span>
      </Link>
      {action}
    </li>
  );
}

export function JobRowsSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div aria-busy="true" aria-label="Loading your jobs">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-4 border-b border-border py-4 last:border-b-0">
          <Skeleton className="h-14 w-14 shrink-0" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-5 w-3/5" />
            <Skeleton className="h-4 w-2/5" />
          </div>
        </div>
      ))}
    </div>
  );
}

export const bookAgainHref = (job: Job) =>
  `/customer/jobs/new?category=${encodeURIComponent(job.categorySlug || job.categoryId || "")}`;
