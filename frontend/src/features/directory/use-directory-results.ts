"use client";

import { useMemo } from "react";
import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";
import {
  DIRECTORY_KEYS,
  directoryApi,
  type DirectoryQuery,
  type DirectorySort,
  type DirectoryWorker,
} from "@/features/workers/directory";
import type { Coords, Filters } from "./use-directory-filters";

const PAGE_SIZE = 20;

const ORDER: Record<DirectorySort, (a: DirectoryWorker, b: DirectoryWorker) => number> = {
  nearest: (a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity),
  rating: (a, b) => b.rating.average - a.rating.average || b.rating.count - a.rating.count,
  jobs: (a, b) => b.completedJobs - a.completedJobs,
  rate: (a, b) => (a.hourlyRate ?? Infinity) - (b.hourlyRate ?? Infinity),
};

/** The saved list comes whole, so it is narrowed here instead of on the server. */
function narrowSaved(workers: DirectoryWorker[], f: Filters) {
  const needle = f.q.toLowerCase();
  const matches = workers.filter(
    (w) =>
      (!f.category || w.category?.slug === f.category) &&
      (!f.free || w.availabilityStatus === "AVAILABLE") &&
      (!f.verified || w.isVerified) &&
      (!f.rating || (w.rating.count > 0 && w.rating.average >= f.rating)) &&
      (!needle || [w.displayName, w.city ?? "", ...w.skills].join(" ").toLowerCase().includes(needle))
  );
  return f.sort ? [...matches].sort(ORDER[f.sort]) : matches;
}

export function useDirectoryResults(
  filters: Filters,
  coords: Coords | null,
  savedList: { data?: { workers: DirectoryWorker[] }; isLoading: boolean; isError: boolean; refetch: () => unknown }
) {
  const query: DirectoryQuery = {
    category: filters.category || undefined,
    q: filters.q || undefined,
    ...(filters.near && coords ? { lat: coords.lat, lng: coords.lng } : {}),
    availableNow: filters.free || undefined,
    verifiedOnly: filters.verified || undefined,
    minRating: filters.rating || undefined,
    sort: filters.sort || (filters.near ? "nearest" : "rating"),
    limit: PAGE_SIZE,
  };

  const search = useInfiniteQuery({
    queryKey: DIRECTORY_KEYS.search(query),
    queryFn: ({ pageParam }) => directoryApi.search({ ...query, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.hasMore ? last.page + 1 : undefined),
    placeholderData: keepPreviousData,
    enabled: !filters.saved,
    staleTime: 30_000,
  });

  const found = useMemo(() => search.data?.pages.flatMap((p) => p.workers) ?? [], [search.data]);

  if (filters.saved) {
    const workers = narrowSaved(savedList.data?.workers ?? [], filters);
    return {
      workers,
      total: workers.length,
      isLoading: savedList.isLoading,
      isError: savedList.isError,
      isRefreshing: false,
      hasMore: false,
      loadingMore: false,
      loadMore: () => {},
      retry: () => void savedList.refetch(),
    };
  }

  return {
    workers: found,
    total: search.data?.pages[0]?.total ?? 0,
    isLoading: search.isPending,
    // A failed "load more" keeps the rows already on screen.
    isError: search.isError && found.length === 0,
    isRefreshing: search.isPlaceholderData,
    hasMore: search.hasNextPage,
    loadingMore: search.isFetchingNextPage,
    loadMore: () => void search.fetchNextPage(),
    retry: () => void search.refetch(),
  };
}
