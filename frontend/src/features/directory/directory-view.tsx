"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { X } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { workersApi } from "@/features/workers/api";
import type { DirectoryWorker } from "@/features/workers/directory";
import { cn } from "@/lib/utils";
import { CompareSheet, CompareTray, MAX_COMPARE } from "./compare";
import { FilterBar } from "./filter-bar";
import { Notice } from "./notice";
import { SearchHero } from "./search-field";
import { TradePicker } from "./trade-picker";
import { useDirectoryFilters } from "./use-directory-filters";
import { useDirectoryResults } from "./use-directory-results";
import { useSavedWorkers } from "./use-saved-workers";
import { columns, WorkerRow } from "./worker-row";

export function DirectoryView() {
  const f = useDirectoryFilters();
  const { filters, update } = f;
  const saved = useSavedWorkers();
  const results = useDirectoryResults(filters, f.coords, saved.saved);
  const categories = useQuery({
    queryKey: ["categories"],
    queryFn: () => workersApi.categories(),
    staleTime: 10 * 60_000,
  });
  const [compare, setCompare] = useState<DirectoryWorker[]>([]);
  const [comparing, setComparing] = useState(false);

  const search = useCallback((q: string) => update({ q }), [update]);

  const toggleCompare = (worker: DirectoryWorker) => {
    if (compare.some((w) => w.id === worker.id)) {
      setCompare(compare.filter((w) => w.id !== worker.id));
    } else if (compare.length >= MAX_COMPARE) {
      toast.problem("You can compare 3 workers at a time. Remove one first.");
    } else {
      setCompare([...compare, worker]);
    }
  };

  const trade = categories.data?.find((c) => c.slug === filters.category);
  const narrowed = Boolean(filters.q || filters.category || filters.free || filters.verified || filters.rating);
  const withDistance = filters.near && !filters.saved;
  const noun = results.total === 1 ? "worker" : "workers";

  return (
    <div className={cn("mx-auto w-full max-w-6xl space-y-4 px-4 py-4 sm:px-6 sm:py-8", compare.length && "pb-28")}>
      <SearchHero
        q={filters.q}
        onSearch={search}
        near={filters.near}
        locating={f.locating}
        onNearMe={f.findNearMe}
        onStopNearMe={f.stopNearMe}
      />

      {f.locationError && (
        <div role="alert" className="flex items-start gap-3 rounded-2xl bg-sky p-4 text-ink">
          <p className="flex-1">{f.locationError}</p>
          <button type="button" aria-label="Dismiss" onClick={f.dismissLocationError} className="-m-2 p-2">
            <X />
          </button>
        </div>
      )}

      <TradePicker
        trades={categories.data ?? []}
        loading={categories.isPending}
        selected={filters.category}
        onSelect={(category) => update({ category })}
      />

      <FilterBar filters={filters} isCustomer={saved.isCustomer} onChange={update} onSortNearest={f.findNearMe} />

      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 pt-2">
        <p aria-live="polite" className="text-lg font-bold">
          {results.isLoading
            ? "Looking for workers"
            : results.isError
              ? ""
              : `${results.total} ${filters.saved ? "saved " : ""}${noun}${trade ? ` for ${trade.name.toLowerCase()}` : ""}`}
        </p>
        <Button asChild variant="link" className="px-0">
          <Link href="/prices">See what jobs usually cost</Link>
        </Button>
      </div>

      {results.isLoading ? (
        <div aria-busy="true" aria-label="Loading workers" className="divide-y rounded-3xl bg-card">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className={cn("grid gap-3 px-4 py-5 sm:px-6 lg:items-center", columns(withDistance))}>
              <div className="flex items-center gap-3">
                <Skeleton className="h-16 w-16 shrink-0 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-5 w-40 max-w-full" />
                  <Skeleton className="h-4 w-28" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 lg:contents">
                <Skeleton className="h-9" />
                <Skeleton className="h-9" />
                <Skeleton className="h-9" />
                {withDistance && <Skeleton className="hidden h-9 lg:block" />}
              </div>
              <Skeleton className="hidden h-10 w-32 rounded-full lg:block" />
            </div>
          ))}
        </div>
      ) : results.isError ? (
        <Notice
          role="alert"
          title="The worker list did not load"
          action={<Button onClick={results.retry}>Try again</Button>}
        >
          Check your internet connection and try again. Your filters are still set.
        </Notice>
      ) : results.workers.length === 0 ? (
        <Notice
          trade={filters.category || "general-handyman"}
          title={filters.saved && !narrowed ? "Nobody saved yet" : "No one matches that"}
          action={
            <>
              <Button onClick={f.clear}>{filters.saved ? "See all workers" : "Clear filters"}</Button>
              <Button asChild variant="outline">
                <Link href={`/customer/jobs/new${filters.category ? `?category=${filters.category}` : ""}`}>
                  Post your job instead
                </Link>
              </Button>
            </>
          }
        >
          {filters.saved && !narrowed
            ? "Tap the bookmark beside a worker to keep them here for next time."
            : withDistance
              ? "Nothing within 25 km fits these filters. Try fewer of them, or post the job and let workers answer."
              : "Try fewer filters. You can also post the job and let nearby workers answer."}
        </Notice>
      ) : (
        <div className={cn("overflow-hidden rounded-3xl bg-card transition-opacity", results.isRefreshing && "opacity-55")}>
          <ul className="divide-y">
            {results.workers.map((worker) => (
              <WorkerRow
                key={worker.id}
                worker={worker}
                withDistance={withDistance}
                canSave={saved.canSave}
                saved={saved.savedIds.has(worker.id)}
                onToggleSave={() => saved.toggle(worker)}
                comparing={compare.some((w) => w.id === worker.id)}
                onToggleCompare={() => toggleCompare(worker)}
              />
            ))}
          </ul>
        </div>
      )}

      {results.hasMore && !results.isLoading && (
        <div className="flex justify-center pt-2">
          <Button variant="secondary" onClick={results.loadMore} isLoading={results.loadingMore}>
            Load more workers
          </Button>
        </div>
      )}

      <CompareTray
        workers={compare}
        onRemove={(id) => setCompare(compare.filter((w) => w.id !== id))}
        onOpen={() => setComparing(true)}
        onClear={() => setCompare([])}
      />
      <CompareSheet workers={compare} open={comparing && compare.length >= 2} onOpenChange={setComparing} />
    </div>
  );
}
