"use client";

import { motion, useReducedMotion } from "motion/react";
import { Check } from "@/components/icons";
import { softSpring } from "@/components/motion";
import { cn } from "@/lib/utils";
import { friendlyDateTime } from "../../format";
import type { Job, JobEvent, JobStatus } from "../../types";

const STEPS: { label: string; event: string[]; status: JobStatus[] }[] = [
  { label: "Booked", event: ["CREATED"], status: ["DRAFT", "OPEN", "MATCHING", "OFFERED"] },
  { label: "Worker accepted", event: ["OFFER_ACCEPTED", "WORKER_ASSIGNED"], status: ["ACCEPTED"] },
  { label: "On the way", event: ["TRAVEL_STARTED"], status: ["EN_ROUTE"] },
  { label: "Arrived", event: ["WORKER_ARRIVED"], status: ["ARRIVED"] },
  { label: "Work under way", event: ["JOB_STARTED"], status: ["IN_PROGRESS"] },
  { label: "Done", event: ["JOB_COMPLETED"], status: ["COMPLETED"] },
];

/** The road from booking to done, with the present step made unmissable. */
export function JobJourney({ job, events }: { job: Job; events: JobEvent[] }) {
  const reduced = useReducedMotion();
  const current = STEPS.findIndex((step) => step.status.includes(job.status));
  if (current < 0) return null;
  const finished = job.status === "COMPLETED";

  return (
    <section aria-labelledby="progress">
      <h2 id="progress" className="sr-only">
        Progress
      </h2>
      <ol>
        {STEPS.map((step, i) => {
          const done = i < current || finished;
          const now = i === current && !finished;
          const at = events.find((e) => step.event.includes(e.eventType))?.createdAt;
          return (
            <li key={step.label} aria-current={now ? "step" : undefined} className="relative flex gap-4 pb-5 last:pb-0">
              {i < STEPS.length - 1 && (
                <span aria-hidden className="absolute bottom-0 left-[15px] top-8 w-0.5 bg-border">
                  {i < current && (
                    <motion.span
                      className="block h-full w-full origin-top bg-primary"
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: 1 }}
                      transition={{ ...softSpring, delay: i * 0.1 }}
                    />
                  )}
                </span>
              )}
              <span
                aria-hidden
                className={cn(
                  "relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                  done ? "bg-primary text-primary-foreground" : now ? "bg-marigold" : "border-2 border-border"
                )}
              >
                {done && <Check className="h-4 w-4" />}
                {now && (
                  <>
                    <motion.span
                      className="absolute inset-0 rounded-full border-2 border-marigold"
                      animate={reduced ? undefined : { scale: [1, 1.6], opacity: [1, 0] }}
                      transition={{ duration: 1.8, repeat: Infinity }}
                    />
                    <span className="h-3 w-3 rounded-full bg-ink" />
                  </>
                )}
              </span>
              <span className="min-w-0 pt-1">
                <span className={cn("block", now ? "text-xl font-bold leading-tight" : done ? "font-semibold" : "text-muted-foreground")}>
                  {step.label}
                  <span className="sr-only">{done ? ", done" : now ? ", current step" : ", not yet"}</span>
                </span>
                {at && (done || now) && (
                  <span className="block text-sm tabular-nums text-muted-foreground">{friendlyDateTime(at)}</span>
                )}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
