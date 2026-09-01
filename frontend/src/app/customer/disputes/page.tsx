"use client";

import Link from "next/link";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { PageTitle } from "@/components/ui/panel";
import { Skeleton } from "@/components/ui/skeleton";
import { disputesApi, DISPUTE_KEYS } from "@/features/disputes/api";
import { DisputeSummary } from "@/features/disputes/components/dispute-status";
import { jobsApi } from "@/features/jobs/api";
import { LoadError } from "@/features/jobs/components/load-error";

export default function DisputesPage() {
  const disputes = useInfiniteQuery({
    queryKey: [...DISPUTE_KEYS.all, "pages"],
    queryFn: ({ pageParam }) => disputesApi.mine({ cursor: pageParam, limit: 20 }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => (page.hasMore ? (page.nextCursor ?? undefined) : undefined),
  });
  // Only to show which job each report is about.
  const jobs = useQuery({ queryKey: ["jobs", "list", { role: "customer" }], queryFn: jobsApi.getAllJobs });
  const items = disputes.data?.pages.flatMap((page) => page.items) ?? [];

  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle title="Reported problems" note="Problems you or a worker raised on your jobs." />
      {disputes.isLoading ? (
        <div className="space-y-3" aria-busy="true" aria-label="Loading reports">
          <Skeleton className="h-40 rounded-2xl" />
          <Skeleton className="h-40 rounded-2xl" />
        </div>
      ) : disputes.isError ? (
        <LoadError what="your reports" onRetry={() => void disputes.refetch()} />
      ) : items.length === 0 ? (
        <div className="rounded-3xl bg-sky p-8 text-ink">
          <p className="font-display text-3xl">Nothing reported</p>
          <p className="mt-2 max-w-[44ch]">
            If a job goes wrong, open it and choose Report a problem. You can follow it from here.
          </p>
          <Button asChild className="mt-5 bg-ink text-white hover:bg-ink/85">
            <Link href="/customer/jobs">See my jobs</Link>
          </Button>
        </div>
      ) : (
        <>
          <ul className="space-y-3">
            {items.map((dispute) => {
              const job = jobs.data?.find((j) => j.id === dispute.jobId);
              return (
                <li key={dispute.id} className="rounded-2xl bg-card p-5">
                  <DisputeSummary dispute={dispute} />
                  <Button asChild variant="link" className="mt-3">
                    <Link href={`/customer/jobs/${dispute.jobId}`}>{job ? `Open "${job.title}"` : "Open the job"}</Link>
                  </Button>
                </li>
              );
            })}
          </ul>
          {disputes.hasNextPage && (
            <Button
              variant="secondary"
              className="mt-4 w-full"
              isLoading={disputes.isFetchingNextPage}
              onClick={() => void disputes.fetchNextPage()}
            >
              Show older reports
            </Button>
          )}
        </>
      )}
    </div>
  );
}
