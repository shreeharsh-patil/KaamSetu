"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Panel } from "@/components/ui/panel";
import { ToolArt } from "@/components/three/tool-art";
import { softSpring, spring } from "@/components/motion";
import { cn } from "@/lib/utils";
import { countdown } from "../../format";
import type { Job, JobMatchingStatusDto } from "../../types";
import { User } from "@/components/icons";
import { aPerson } from "../../words";

/** Seconds left, ticking locally between server updates. Null until we know. */
export function useCountdown(matching?: JobMatchingStatusDto["matching"]) {
  const [seconds, setSeconds] = useState<number | null>(null);
  const remaining = matching?.remainingSeconds;
  const expiresAt = matching?.expiresAt;

  useEffect(() => {
    const deadline =
      remaining !== undefined
        ? Date.now() + remaining * 1000
        : expiresAt
          ? new Date(expiresAt).getTime()
          : null;
    if (deadline === null) return;
    const tick = () => setSeconds(Math.max(0, Math.round((deadline - Date.now()) / 1000)));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [remaining, expiresAt]);

  return seconds;
}

export function SearchPanel({
  job,
  matching,
  seconds,
}: {
  job: Job;
  matching?: JobMatchingStatusDto["matching"];
  seconds: number | null;
}) {
  const reduced = useReducedMotion();
  const sent = matching?.offersSent ?? 0;
  const pending = Math.min(matching?.pendingOffers ?? 0, sent);
  const wave = matching?.currentWave ?? 0;
  const waves = matching?.maxWaves || 3;
  const total =
    matching?.startedAt && matching.expiresAt
      ? (new Date(matching.expiresAt).getTime() - new Date(matching.startedAt).getTime()) / 1000
      : 0;
  const share = total > 0 && seconds !== null ? Math.min(1, seconds / total) : 1;
  const slips = Math.min(sent, 9);

  return (
    <Panel tone="enamel">
      <div className="flex items-start justify-between gap-3">
        <h1 className="font-display text-4xl sm:text-5xl">
          {sent > 0 ? "Waiting for a yes" : `Finding you ${aPerson(job.categorySlug || job.category)}`}
        </h1>
        <motion.div
          className="shrink-0 origin-bottom"
          animate={reduced ? undefined : { rotate: [-7, 7, -7], y: [0, -8, 0] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
        >
          <ToolArt trade={job.categorySlug || job.category} priority className="h-24 w-24 sm:h-40 sm:w-40" sizes="160px" />
        </motion.div>
      </div>

      {seconds !== null && (
        <div className="mt-6">
          <p className="flex items-baseline gap-3">
            <span role="timer" className="font-display text-6xl tabular-nums text-marigold sm:text-7xl">
              {countdown(seconds)}
            </span>
            <span className="text-white/80">left in this search</span>
          </p>
          <div aria-hidden className="mt-3 h-3 overflow-hidden rounded-full bg-white/15">
            <motion.div
              className="h-full w-full origin-left rounded-full bg-marigold"
              initial={false}
              animate={{ scaleX: share }}
              transition={{ duration: 1, ease: "linear" }}
            />
          </div>
        </div>
      )}

      {job.preferredWorkerId && wave <= 1 && (
        <p className="mt-5 rounded-2xl bg-white/15 p-4 font-semibold">
          The worker you chose is asked first. If they cannot come, we ask others nearby.
        </p>
      )}

      <div className="mt-6" aria-live="polite">
        <p className="text-lg font-bold">
          {sent === 0
            ? "Looking at who is available near you"
            : `Sent to ${sent} ${sent === 1 ? "person" : "people"}${pending ? `, ${pending} yet to answer` : ""}`}
        </p>
        {slips > 0 && (
          <ul aria-hidden className="mt-3 flex flex-wrap gap-2">
            <AnimatePresence>
              {Array.from({ length: slips }, (_, i) => {
                const waiting = i >= slips - pending;
                return (
                  <motion.li
                    key={i}
                    className={cn(
                      "flex h-16 w-14 flex-col items-center justify-end gap-1 rounded-xl pb-2 text-xs font-bold",
                      waiting ? "bg-white text-ink" : "bg-white/15 text-white/70"
                    )}
                    initial={{ opacity: 0, y: -28, rotate: -12 }}
                    animate={{ opacity: 1, y: 0, rotate: 0 }}
                    transition={{ ...spring, delay: i * 0.07 }}
                  >
                    <User className="h-6 w-6" weight="fill" />
                    {waiting ? (
                      <motion.span
                        animate={reduced ? undefined : { opacity: [1, 0.65, 1] }}
                        transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.2 }}
                      >
                        Asked
                      </motion.span>
                    ) : (
                      "Passed"
                    )}
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        )}
      </div>

      {wave > 0 && (
        <div className="mt-6">
          <div aria-hidden className="flex gap-1.5">
            {Array.from({ length: waves }, (_, i) => (
              <span key={i} className="h-2 flex-1 overflow-hidden rounded-full bg-white/15">
                {i < wave && (
                  <motion.span
                    className="block h-full w-full origin-left rounded-full bg-white"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={softSpring}
                  />
                )}
              </span>
            ))}
          </div>
          <p className="mt-2 text-sm text-white/80">
            Round {Math.min(wave, waves)} of {waves}. If nobody in one round accepts, we ask the next people.
          </p>
        </div>
      )}
    </Panel>
  );
}
