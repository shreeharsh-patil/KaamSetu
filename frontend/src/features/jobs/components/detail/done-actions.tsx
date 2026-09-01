"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Receipt, Star } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/use-auth";
import { jobsApi } from "../../api";
import type { Job } from "../../types";
import { firstName } from "../../words";

/** After the work: rate it, keep the receipt, book them again. */
export function DoneActions({ job }: { job: Job }) {
  const { user } = useAuth();
  const reviews = useQuery({ queryKey: ["jobs", job.id, "reviews"], queryFn: () => jobsApi.getJobReviews(job.id) });
  const mine = reviews.data?.find((review) => review.reviewerId === user?.id);
  const name = firstName(job.worker?.name);
  const again = new URLSearchParams({
    category: job.categorySlug || job.categoryId || "",
    ...(job.worker ? { worker: job.worker.id, workerName: job.worker.name } : {}),
  });

  return (
    <div className="space-y-2">
      {mine ? (
        <p className="flex items-center gap-2 rounded-2xl bg-card p-4 font-semibold">
          <Star weight="fill" className="h-5 w-5 text-marigold-deep" />
          You rated this job {mine.rating} out of 5
        </p>
      ) : (
        job.worker &&
        !reviews.isLoading && (
          <Button asChild variant="accent" size="lg" className="w-full">
            <Link href={`/workers/${job.worker.id}?reviewJob=${job.id}`}>
              <Star className="h-5 w-5" />
              Rate {name}
            </Link>
          </Button>
        )
      )}
      <Button asChild variant="outline" className="w-full">
        <Link href={`/customer/jobs/${job.id}/receipt`}>
          <Receipt className="h-5 w-5" />
          View receipt
        </Link>
      </Button>
      <Button asChild className="w-full">
        <Link href={`/customer/jobs/new?${again}`}>{name ? `Book ${name} again` : "Book again"}</Link>
      </Button>
    </div>
  );
}
