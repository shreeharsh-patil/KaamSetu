"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DIRECTORY_KEYS, directoryApi } from "@/features/workers/directory";
import { Notice } from "../notice";
import { PriceRanges, type Priced } from "./price-ranges";
import { PriceTable } from "./price-table";
import { ToolArt } from "@/components/three/tool-art";

export function PriceGuideView() {
  const [asTable, setAsTable] = useState(false);
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: DIRECTORY_KEYS.priceGuide,
    queryFn: () => directoryApi.priceGuide(),
    staleTime: 5 * 60_000,
  });

  const entries = data?.entries ?? [];
  const priced = entries
    .filter((e): e is Priced => e.low !== null && e.typical !== null && e.high !== null)
    .sort((a, b) => a.typical - b.typical);
  const unpriced = entries.filter((e) => e.low === null || e.typical === null || e.high === null);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-4 sm:px-6 sm:py-8">
      <header className="rounded-3xl bg-marigold p-5 text-ink sm:p-9">
        <h1 className="font-display text-[2.6rem] sm:text-6xl">What jobs cost</h1>
        <p className="mt-3 max-w-[52ch] text-lg">
          Taken from prices recorded on finished KaamSetu jobs. Your own job may cost more or less, depending on the
          work and the parts.
        </p>
      </header>

      {isPending ? (
        <div aria-busy="true" aria-label="Loading prices" className="space-y-6 rounded-3xl bg-card p-5 sm:p-7">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="space-y-3">
              <Skeleton className="h-7 w-48" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-32" />
            </div>
          ))}
        </div>
      ) : isError ? (
        <Notice role="alert" title="Prices did not load" action={<Button onClick={() => refetch()}>Try again</Button>}>
          Check your internet connection and try again.
        </Notice>
      ) : (
        <>
          {priced.length === 0 ? (
            <Notice
              title="Not enough finished jobs yet"
              trade="general-handyman"
              action={
                <Button asChild>
                  <Link href="/workers">See workers and their rates</Link>
                </Button>
              }
            >
              We show a price once a trade has at least 3 finished jobs. Until then, each worker&apos;s hourly rate is
              on their profile.
            </Notice>
          ) : (
            <section aria-labelledby="ranges-heading" className="rounded-3xl bg-card p-4 sm:p-7">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 id="ranges-heading" className="text-2xl font-bold tracking-tight">
                    Price per job
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Half of finished jobs fall inside each bar. The mark is the typical price.
                  </p>
                </div>
                <Button variant="secondary" size="sm" className="h-11" aria-pressed={asTable} onClick={() => setAsTable(!asTable)}>
                  {asTable ? "Show as chart" : "Show as table"}
                </Button>
              </div>
              {asTable ? <PriceTable entries={priced} /> : <PriceRanges entries={priced} />}
            </section>
          )}

          {unpriced.length > 0 && priced.length > 0 && (
            <section aria-labelledby="unpriced-heading">
              <h2 id="unpriced-heading" className="text-2xl font-bold tracking-tight">
                Not enough finished jobs yet
              </h2>
              <p className="mt-1 text-muted-foreground">A trade needs 3 finished jobs before we show a price.</p>
              <ul className="mt-3 divide-y rounded-3xl bg-card px-4 sm:px-6">
                {unpriced.map((entry) => (
                  <li key={entry.category.id} className="flex items-center gap-3 py-3">
                    <ToolArt trade={entry.category.slug} className="h-14 w-14" sizes="56px" />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{entry.category.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {entry.sampleSize === 0
                          ? "No finished jobs so far"
                          : `${entry.sampleSize} finished ${entry.sampleSize === 1 ? "job" : "jobs"} so far`}
                      </p>
                    </div>
                    <Button asChild variant="link">
                      <Link href={`/workers?category=${entry.category.slug}`}>
                        See workers<span className="sr-only"> for {entry.category.name}</span>
                      </Link>
                    </Button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}
