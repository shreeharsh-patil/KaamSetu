import Link from "next/link";
import { Check, Plus } from "@/components/icons";
import { ToolArt } from "@/components/three/tool-art";
import type { DirectoryWorker } from "@/features/workers/directory";
import { cn, formatINR } from "@/lib/utils";
import { AVAILABILITY, distanceLabel } from "./format";
import { SaveButton } from "./save-button";
import { VerifiedMark, WorkerFace } from "./worker-face";

/** Shared by the header and every row so the figures line up down the page. */
export const columns = (withDistance: boolean) =>
  withDistance
    ? "lg:grid-cols-[minmax(0,2.4fr)_repeat(4,minmax(0,1fr))_auto]"
    : "lg:grid-cols-[minmax(0,2.4fr)_repeat(3,minmax(0,1fr))_auto]";

function Figure({ value, caption, quiet }: { value: string; caption: string; quiet?: boolean }) {
  return (
    <div className="min-w-0">
      <dd
        className={cn(
          "truncate tabular-nums",
          quiet ? "text-[15px] font-semibold text-muted-foreground" : "font-display text-[19px] lg:text-2xl"
        )}
      >
        {value}
      </dd>
      <dt className="mt-0.5 truncate text-xs text-muted-foreground lg:text-[13px]">{caption}</dt>
    </div>
  );
}

export function WorkerRow({
  worker,
  withDistance,
  canSave,
  saved,
  onToggleSave,
  comparing,
  onToggleCompare,
}: {
  worker: DirectoryWorker;
  withDistance: boolean;
  canSave: boolean;
  saved: boolean;
  onToggleSave: () => void;
  comparing: boolean;
  onToggleCompare: () => void;
}) {
  const state = AVAILABILITY[worker.availabilityStatus];
  const place = [worker.category?.name ?? "Tradesperson", worker.city].filter(Boolean).join(" in ");
  const { count, average } = worker.rating;

  return (
    <li
      className={cn(
        "relative grid gap-x-4 gap-y-3 px-4 py-5 transition-colors sm:px-6 lg:items-center",
        comparing ? "bg-marigold/[0.14]" : "hover:bg-foreground/[0.03]",
        columns(withDistance)
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        {worker.profilePhotoUrl ? (
          <WorkerFace name={worker.displayName} photoUrl={worker.profilePhotoUrl} className="h-16 w-16" />
        ) : (
          <ToolArt trade={worker.category?.slug} className="h-16 w-16 shrink-0" sizes="64px" />
        )}
        <div className="min-w-0 flex-1">
          <h3 className="flex items-center gap-1.5 text-lg font-bold leading-tight">
            <Link
              href={`/workers/${worker.id}`}
              className="truncate after:absolute after:inset-0 focus-visible:underline focus-visible:ring-0 focus-visible:ring-offset-0"
            >
              {worker.displayName}
            </Link>
            {worker.isVerified && <VerifiedMark />}
          </h3>
          <p className="truncate text-sm text-muted-foreground">{place}</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-sm font-semibold">
            <span aria-hidden className={cn("h-2.5 w-2.5 rounded-full", state.dot)} />
            <span className={worker.availabilityStatus === "AVAILABLE" ? "" : "font-normal text-muted-foreground"}>
              {state.label}
            </span>
          </p>
        </div>
        {canSave && (
          <SaveButton
            saved={saved}
            name={worker.displayName}
            onToggle={onToggleSave}
            className="relative z-10 self-start lg:hidden"
          />
        )}
      </div>

      <dl className={cn("grid gap-3 lg:contents", withDistance ? "grid-cols-4" : "grid-cols-3")}>
        {worker.hourlyRate ? (
          <Figure value={formatINR(worker.hourlyRate)} caption="per hour" />
        ) : (
          <Figure value="Not set" caption="hourly rate" quiet />
        )}
        {count > 0 ? (
          <Figure value={`${average.toFixed(1)} ★`} caption={count === 1 ? "1 review" : `${count} reviews`} />
        ) : (
          <Figure value="New" caption="no reviews" quiet />
        )}
        <Figure value={worker.completedJobs.toLocaleString("en-IN")} caption="jobs done" />
        {withDistance &&
          (worker.distanceKm === null ? (
            <Figure value="Unknown" caption="distance" quiet />
          ) : (
            <Figure value={distanceLabel(worker.distanceKm)} caption="away, roughly" />
          ))}
      </dl>

      <div className="relative z-10 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={onToggleCompare}
          aria-pressed={comparing}
          className={cn(
            "inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-sm font-semibold transition-colors",
            comparing ? "bg-ink text-white dark:bg-marigold dark:text-ink" : "bg-secondary hover:bg-foreground/15"
          )}
        >
          {comparing ? <Check /> : <Plus />}
          {comparing ? "Comparing" : "Compare"}
          <span className="sr-only"> {worker.displayName}</span>
        </button>
        {canSave && (
          <SaveButton saved={saved} name={worker.displayName} onToggle={onToggleSave} className="hidden lg:flex" />
        )}
      </div>
    </li>
  );
}
