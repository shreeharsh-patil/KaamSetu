"use client";

import Link from "next/link";
import { ChevronRight } from "@/components/icons";
import { CountUp } from "@/components/motion";
import { ToolArt } from "@/components/three/tool-art";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export interface Queue {
  href: string;
  one: string;
  many: string;
  count: number | null;
  more: boolean;
  oldest: string | null;
}

/** What is waiting for a person to decide. The one loud field on the overview. */
export function DecisionQueue({ queues, failed, onRetry }: { queues: Queue[]; failed: boolean; onRetry: () => void }) {
  const loaded = queues.every((q) => q.count !== null);
  const clear = loaded && queues.every((q) => q.count === 0);

  return (
    <section
      aria-labelledby="queue-title"
      className={cn("relative overflow-hidden rounded-[28px] p-5 sm:p-7", clear ? "bg-enamel text-white" : "bg-marigold text-ink")}
    >
      <div className="flex items-center justify-between gap-4">
        <h2 id="queue-title" className="font-display text-2xl sm:text-3xl">
          {clear ? "Nothing is waiting on you" : "Waiting for your decision"}
        </h2>
        <ToolArt trade="general-handyman" priority className="h-16 w-16 shrink-0 sm:h-24 sm:w-24" />
      </div>

      {failed && (
        <div role="alert" className="mt-3 flex flex-wrap items-center gap-3">
          <p className="font-semibold">Some queues did not load.</p>
          <Button size="sm" variant="secondary" onClick={onRetry}>
            Try again
          </Button>
        </div>
      )}

      <ul className={cn("mt-2 divide-y", clear ? "divide-white/20" : "divide-ink/15")}>
        {queues.map((q) => (
          <li key={q.href}>
            <Link href={q.href} className="flex items-center gap-4 rounded-lg py-3 focus-visible:ring-current">
              <span className="w-20 shrink-0 font-display text-4xl tabular-nums sm:w-28 sm:text-6xl">
                {q.count === null ? (
                  failed ? (
                    "?"
                  ) : (
                    <Skeleton className="h-9 w-12 bg-ink/10" />
                  )
                ) : (
                  <>
                    <CountUp value={q.count} />
                    {q.more && "+"}
                  </>
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-lg font-bold leading-tight">{q.count === 1 && !q.more ? q.one : q.many}</span>
                {q.oldest && <span className="block text-sm">Longest wait {q.oldest}</span>}
              </span>
              <ChevronRight className="h-5 w-5 shrink-0" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
