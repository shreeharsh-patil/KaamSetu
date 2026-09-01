"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { Star } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SectionHead } from "@/components/ui/panel";
import { cn } from "@/lib/utils";
import { reviewsApi } from "../api";
import type { WorkerReview } from "../types";

export function Stars({ value, className }: { value: number; className?: string }) {
  return (
    <span role="img" aria-label={`${value} out of 5 stars`} className={cn("inline-flex gap-0.5", className)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} weight="fill" className={n <= Math.round(value) ? "text-marigold-deep" : "text-foreground/15"} />
      ))}
    </span>
  );
}

const PARTS: Array<[keyof WorkerReview, string]> = [
  ["qualityRating", "Quality of work"],
  ["punctualityRating", "On time"],
  ["communicationRating", "Easy to talk to"],
];

function PartScores({ reviews }: { reviews: WorkerReview[] }) {
  const rows = PARTS.flatMap(([key, label]) => {
    const scores = reviews.map((r) => r[key]).filter((v): v is number => typeof v === "number");
    return scores.length ? [{ label, value: scores.reduce((a, b) => a + b, 0) / scores.length }] : [];
  });
  if (!rows.length) return null;
  return (
    <dl className="min-w-[14rem] flex-1 space-y-2">
      {rows.map((row) => (
        <div key={row.label} className="grid grid-cols-[8rem_1fr_2rem] items-center gap-3 text-sm">
          <dt className="text-muted-foreground">{row.label}</dt>
          <dd aria-hidden className="h-2 overflow-hidden rounded-full bg-foreground/10">
            <div className="h-full rounded-full bg-primary" style={{ width: `${(row.value / 5) * 100}%` }} />
          </dd>
          <dd className="text-right font-semibold tabular-nums">{row.value.toFixed(1)}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ReviewsSection({
  workerId,
  name,
  rating,
}: {
  workerId: string;
  name: string;
  rating: { average: number; count: number };
}) {
  const query = useInfiniteQuery({
    queryKey: ["reviews", "worker", workerId],
    queryFn: ({ pageParam }) => reviewsApi.getWorkerReviews(workerId, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
  const reviews = query.data?.pages.flatMap((p) => p.reviews) ?? [];
  const count = Math.max(rating.count, reviews.length);

  return (
    <section aria-labelledby="reviews-heading">
      <SectionHead id="reviews-heading" title="Reviews" />
      <div className="rounded-3xl bg-card p-5 sm:p-7">
        {count === 0 && !query.isLoading ? (
          <div>
            <p className="font-display text-3xl">New here</p>
            <p className="mt-2 max-w-[48ch] text-muted-foreground">
              Nobody has reviewed {name} yet. Reviews can only be written after a finished job, so the first one could
              be yours.
            </p>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-x-8 gap-y-5">
              {rating.count > 0 && (
                <div>
                  <p className="font-display text-6xl tabular-nums">{rating.average.toFixed(1)}</p>
                  <Stars value={rating.average} className="mt-2 text-lg" />
                  <p className="mt-1 text-sm text-muted-foreground">
                    {rating.count === 1 ? "1 review" : `${rating.count} reviews`}
                  </p>
                </div>
              )}
              <PartScores reviews={reviews} />
            </div>

            {query.isLoading ? (
              <div className="mt-6 space-y-3" aria-busy="true" aria-label="Loading reviews">
                <Skeleton className="h-16" />
                <Skeleton className="h-16" />
              </div>
            ) : query.isError && !reviews.length ? (
              <div role="alert" className="mt-6 space-y-2">
                <p>The written reviews did not load.</p>
                <Button variant="secondary" size="sm" onClick={() => query.refetch()}>
                  Try again
                </Button>
              </div>
            ) : (
              <ul className="mt-5 divide-y border-t">
                {reviews.map((review) => (
                  <li key={review.id} className="py-4 last:pb-0">
                    <div className="flex items-center justify-between gap-3">
                      <Stars value={review.overallRating} />
                      <time dateTime={review.createdAt} className="text-sm text-muted-foreground">
                        {new Date(review.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </time>
                    </div>
                    {review.comment && <p className="mt-2 max-w-[65ch] break-words">{review.comment}</p>}
                  </li>
                ))}
              </ul>
            )}
            {query.hasNextPage && (
              <Button
                variant="secondary"
                size="sm"
                className="mt-4"
                isLoading={query.isFetchingNextPage}
                onClick={() => query.fetchNextPage()}
              >
                Older reviews
              </Button>
            )}
          </>
        )}
      </div>
    </section>
  );
}
