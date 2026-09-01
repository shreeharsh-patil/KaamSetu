"use client";

import { motion } from "motion/react";
import type { JobStatus } from "@/features/jobs/types";
import { softSpring } from "@/components/motion";
import { cn } from "@/lib/utils";

interface JobTimelineProps {
  status: JobStatus;
  className?: string;
}

const STEPS: { status: JobStatus; label: string }[] = [
  { status: "ACCEPTED", label: "Booked" },
  { status: "EN_ROUTE", label: "On the way" },
  { status: "ARRIVED", label: "Arrived" },
  { status: "IN_PROGRESS", label: "Working" },
  { status: "COMPLETED", label: "Done" },
];

const STOPPED: Partial<Record<JobStatus, string>> = {
  CANCELLED: "This job was cancelled.",
  EXPIRED: "This job closed without anyone taking it.",
  DISPUTED: "This job is paused while a reported problem is reviewed.",
};

/** Five bars, one per stage. The current one is tall, filled and named in bold. */
export function JobTimeline({ status, className }: JobTimelineProps) {
  const stopped = STOPPED[status];
  if (stopped) {
    return (
      <p
        className={cn(
          "rounded-xl border-2 p-4 font-semibold",
          status === "DISPUTED" ? "border-destructive" : "border-border",
          className
        )}
      >
        {stopped}
      </p>
    );
  }

  // -1 while nobody has taken the job yet.
  const current = STEPS.findIndex((step) => step.status === status);

  return (
    <ol className={cn("grid w-full grid-cols-5 items-end gap-1.5", className)}>
      {STEPS.map((step, index) => {
        const done = index < current || status === "COMPLETED";
        const now = index === current && status !== "COMPLETED";
        return (
          <li key={step.status} aria-current={now ? "step" : undefined} className="min-w-0">
            <span className={cn("block overflow-hidden rounded-full bg-foreground/10", now ? "h-4" : "h-2")}>
              {(done || now) && (
                <motion.span
                  className={cn("block h-full w-full origin-left rounded-full", now ? "bg-marigold" : "bg-primary")}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ ...softSpring, delay: index * 0.08 }}
                />
              )}
            </span>
            <span
              className={cn(
                "mt-2 block text-xs leading-tight sm:text-sm",
                now ? "font-bold text-foreground" : done ? "text-foreground" : "text-muted-foreground"
              )}
            >
              {step.label}
              {done && <span className="sr-only">, done</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
