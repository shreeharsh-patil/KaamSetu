"use client";

import { use } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Printer } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { jobsApi } from "@/features/jobs/api";
import { LoadError } from "@/features/jobs/components/load-error";
import { ReceiptSheet } from "@/features/jobs/components/detail/receipt-sheet";
import { QUERY_KEYS } from "@/lib/api/query-keys";

export default function ReceiptPage({ params }: { params: Promise<{ jobId: string }> }) {
  const { jobId } = use(params);
  const job = useQuery({ queryKey: QUERY_KEYS.JOBS.DETAIL(jobId), queryFn: () => jobsApi.getJobById(jobId) });
  const events = useQuery({
    queryKey: ["jobs", jobId, "events", job.data?.status],
    queryFn: () => jobsApi.getJobEvents(jobId),
    enabled: job.data?.status === "COMPLETED",
  });

  if (job.isLoading || events.isLoading) {
    return <Skeleton className="mx-auto h-[32rem] max-w-2xl rounded-3xl" />;
  }

  const back = (
    <Button asChild variant="ghost" size="sm" className="-ml-3">
      <Link href={`/customer/jobs/${jobId}`}>
        <ArrowLeft className="h-4 w-4" />
        Back to the job
      </Link>
    </Button>
  );

  if (!job.data) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        {back}
        <LoadError what="this receipt" onRetry={() => void job.refetch()} />
      </div>
    );
  }

  if (job.data.status !== "COMPLETED") {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        {back}
        <div className="rounded-3xl bg-card p-8">
          <h1 className="font-display text-3xl">No receipt yet</h1>
          <p className="mt-2 text-muted-foreground">A receipt appears once the job is marked done.</p>
        </div>
      </div>
    );
  }

  const completedAt = events.data?.find((e) => e.eventType === "JOB_COMPLETED")?.createdAt ?? job.data.updatedAt;

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="no-print flex items-center justify-between gap-3">
        {back}
        <Button onClick={() => window.print()}>
          <Printer className="h-5 w-5" />
          Print or save PDF
        </Button>
      </div>
      <ReceiptSheet job={job.data} completedAt={completedAt} />
    </div>
  );
}
