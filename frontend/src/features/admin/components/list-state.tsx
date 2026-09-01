"use client";

import type { ReactNode } from "react";
import { ToolArt, type Trade } from "@/components/three/tool-art";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api/errors";

interface ListStateProps {
  query: {
    isLoading: boolean;
    isError: boolean;
    error: unknown;
    refetch: () => unknown;
    hasNextPage: boolean;
    isFetchingNextPage: boolean;
    fetchNextPage: () => unknown;
  };
  count: number;
  empty: { title: string; note: string; trade?: Trade; action?: ReactNode };
  children: ReactNode;
}

/** Loading, failure, nothing here, and "load more" for every admin list. */
export function ListState({ query, count, empty, children }: ListStateProps) {
  if (query.isLoading) {
    return (
      <div aria-busy="true" aria-label="Loading" className="divide-y divide-border rounded-2xl bg-card px-4 md:px-5">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex items-center gap-4 py-4">
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-2/5" />
              <Skeleton className="h-3 w-1/4" />
            </div>
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
        ))}
      </div>
    );
  }

  if (query.isError && count === 0) {
    const denied = query.error instanceof ApiError && query.error.status === 403;
    return (
      <div role="alert" className="rounded-2xl bg-card p-6 sm:p-8">
        <h2 className="text-xl font-bold">{denied ? "Your account cannot see this" : "This list did not load"}</h2>
        <p className="mt-1 text-muted-foreground">
          {denied
            ? "Only administrators have access. Ask one if you need something from here."
            : query.error instanceof Error
              ? query.error.message
              : "Check your connection and try again."}
        </p>
        {!denied && (
          <Button className="mt-4" onClick={() => query.refetch()}>
            Try again
          </Button>
        )}
      </div>
    );
  }

  if (count === 0) {
    return (
      <div className="flex flex-col items-start gap-4 rounded-2xl bg-card p-6 sm:flex-row sm:items-center sm:p-8">
        <ToolArt trade={empty.trade} className="h-24 w-24" />
        <div>
          <h2 className="text-xl font-bold">{empty.title}</h2>
          <p className="mt-1 max-w-[55ch] text-muted-foreground">{empty.note}</p>
          {empty.action && <div className="mt-4">{empty.action}</div>}
        </div>
      </div>
    );
  }

  return (
    <>
      {children}
      {query.hasNextPage && (
        <div className="mt-4 flex justify-center">
          <Button variant="outline" isLoading={query.isFetchingNextPage} onClick={() => query.fetchNextPage()}>
            Load more
          </Button>
        </div>
      )}
    </>
  );
}
