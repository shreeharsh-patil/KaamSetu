"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { X } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetDescription,
  BottomSheetHeader,
  BottomSheetTitle,
} from "@/components/ui/bottom-sheet";
import type { DirectoryWorker } from "@/features/workers/directory";
import { cn, formatINR } from "@/lib/utils";
import { AVAILABILITY, askHref, distanceLabel, firstName, languageList } from "./format";
import { VerifiedMark, WorkerFace } from "./worker-face";

export const MAX_COMPARE = 3;

export function CompareTray({
  workers,
  onRemove,
  onOpen,
  onClear,
}: {
  workers: DirectoryWorker[];
  onRemove: (id: string) => void;
  onOpen: () => void;
  onClear: () => void;
}) {
  return (
    <AnimatePresence>
      {workers.length > 0 && (
        <motion.div
          initial={{ y: "120%" }}
          animate={{ y: 0 }}
          exit={{ y: "120%" }}
          role="region"
          aria-label="Workers picked for comparison"
          className="fixed inset-x-2 bottom-[calc(0.5rem+env(safe-area-inset-bottom))] z-40 mx-auto flex max-w-xl items-center gap-2 rounded-full bg-ink p-2 text-white shadow-float dark:bg-card dark:ring-1 dark:ring-border"
        >
          <ul className="flex flex-1 items-center gap-1">
            {workers.map((w) => (
              <li key={w.id}>
                <button
                  type="button"
                  onClick={() => onRemove(w.id)}
                  aria-label={`Remove ${w.displayName} from comparison`}
                  className="relative block rounded-full"
                >
                  <WorkerFace name={w.displayName} photoUrl={w.profilePhotoUrl} className="h-11 w-11" />
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-white text-[10px] text-ink">
                    <X />
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <button type="button" onClick={onClear} className="h-11 rounded-full px-3 text-sm font-semibold underline-offset-4 hover:underline">
            Clear
          </button>
          <Button variant="accent" size="sm" className="h-11" disabled={workers.length < 2} onClick={onOpen}>
            {workers.length < 2 ? "Pick one more" : `Compare ${workers.length}`}
          </Button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface Line {
  label: string;
  show: (w: DirectoryWorker) => React.ReactNode;
  /** Higher is better. Null keeps a worker out of the running. */
  score?: (w: DirectoryWorker) => number | null;
}

const LINES: Line[] = [
  {
    label: "Rate per hour",
    show: (w) => (w.hourlyRate ? formatINR(w.hourlyRate) : "Not set"),
    score: (w) => (w.hourlyRate ? -w.hourlyRate : null),
  },
  {
    label: "Rating",
    show: (w) =>
      w.rating.count ? `${w.rating.average.toFixed(1)} ★ from ${w.rating.count}` : "No reviews yet",
    score: (w) => (w.rating.count ? w.rating.average : null),
  },
  { label: "Jobs done", show: (w) => w.completedJobs, score: (w) => w.completedJobs || null },
  {
    label: "Distance",
    show: (w) => (w.distanceKm === null ? "Unknown" : `About ${distanceLabel(w.distanceKm)}`),
    score: (w) => (w.distanceKm === null ? null : -w.distanceKm),
  },
  { label: "Right now", show: (w) => AVAILABILITY[w.availabilityStatus].label },
  { label: "Verified", show: (w) => (w.isVerified ? "Yes" : "Not yet") },
  { label: "Trade", show: (w) => w.category?.name ?? "Not set" },
  { label: "Area", show: (w) => w.city ?? "Not set" },
  { label: "Languages", show: (w) => languageList(w.languages) || "Not set" },
  { label: "Skills", show: (w) => w.skills.join(", ") || "Not listed" },
];

export function CompareSheet({
  workers,
  open,
  onOpenChange,
}: {
  workers: DirectoryWorker[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const withDistance = workers.some((w) => w.distanceKm !== null);
  const grid = { gridTemplateColumns: `repeat(${workers.length}, minmax(0, 1fr))` };

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange}>
      <BottomSheetContent className="max-h-[92dvh] px-4 sm:max-w-3xl sm:px-6">
        <BottomSheetHeader>
          <BottomSheetTitle>Side by side</BottomSheetTitle>
          <BottomSheetDescription>The highlighted figure is the better one of these.</BottomSheetDescription>
        </BottomSheetHeader>

        <div className="grid gap-3" style={grid}>
          {workers.map((w) => (
            <Link key={w.id} href={`/workers/${w.id}`} className="flex min-w-0 flex-col gap-2 rounded-xl">
              <WorkerFace name={w.displayName} photoUrl={w.profilePhotoUrl} />
              <span className="font-bold leading-tight">
                {w.displayName} {w.isVerified && <VerifiedMark />}
              </span>
            </Link>
          ))}
        </div>

        <dl className="mt-4">
          {LINES.filter((line) => withDistance || line.label !== "Distance").map((line) => {
            const scores = workers.map((w) => line.score?.(w) ?? null);
            const real = scores.filter((s): s is number => s !== null);
            const best = real.length && real.some((s) => s !== real[0]) ? Math.max(...real) : null;
            return (
              <div key={line.label} className="border-t py-3">
                <dt className="mb-1 text-[13px] text-muted-foreground">{line.label}</dt>
                <div className="grid gap-3" style={grid}>
                  {workers.map((w, i) => (
                    <dd key={w.id} className="min-w-0 break-words text-[15px] font-semibold tabular-nums">
                      <span className="sr-only">{w.displayName}: </span>
                      <span
                        className={cn(
                          best !== null && scores[i] === best && "-ml-2 inline-block rounded-full bg-marigold px-2 text-ink"
                        )}
                      >
                        {line.show(w)}
                      </span>
                    </dd>
                  ))}
                </div>
              </div>
            );
          })}
        </dl>

        <div className="sticky -bottom-6 -mx-4 grid gap-3 bg-card px-4 py-4 sm:-mx-6 sm:px-6" style={grid}>
          {workers.map((w) => (
            <Button key={w.id} asChild size="sm" className="h-11 min-w-0 px-2">
              <Link href={askHref({ id: w.id, displayName: w.displayName, categorySlug: w.category?.slug })}>
                <span className="truncate">Ask {firstName(w.displayName)}</span>
              </Link>
            </Button>
          ))}
        </div>
      </BottomSheetContent>
    </BottomSheet>
  );
}
