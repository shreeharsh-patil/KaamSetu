"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { CountUp } from "@/components/motion";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatMoney } from "@/lib/money/format-money";
import { cn } from "@/lib/utils";
import { WORKER_KEYS, workersApi } from "@/features/workers/api";
import { startOfWeek } from "@/features/workers/components/format";
import { Problem } from "@/features/workers/components/states";
import { useWords } from "@/features/workers/components/words";
import { earningsApi } from "../api";
import { EARNINGS_KEYS } from "../keys";
import { GoalSheet } from "./goal-sheet";

/** True only the first time this week's goal is seen as reached. */
function useFirstReach(reached: boolean, goal: number): boolean {
  const [fresh, setFresh] = useState(false);
  useEffect(() => {
    if (!reached) return;
    const key = `kaamsetu_goal_seen_${startOfWeek().toDateString()}_${goal}`;
    try {
      if (localStorage.getItem(key)) return;
      localStorage.setItem(key, "1");
    } catch {
      return;
    }
    setFresh(true);
  }, [reached, goal]);
  return fresh;
}

export function WeeklyGoal() {
  const words = useWords();
  const [editing, setEditing] = useState(false);
  const profile = useQuery({ queryKey: WORKER_KEYS.profile, queryFn: workersApi.me });
  const week = useQuery({ queryKey: EARNINGS_KEYS.week, queryFn: earningsApi.getWeekSummary });

  const goal = profile.data?.weeklyGoalPaise ? profile.data.weeklyGoalPaise / 100 : null;
  const net = week.data?.netEarnings ?? 0;
  const reached = goal !== null && week.data !== undefined && net >= goal;
  const fresh = useFirstReach(reached, goal ?? 0);
  const fraction = goal ? Math.min(1, Math.max(0, net / goal)) : 0;

  if (profile.isLoading || week.isLoading) return <Skeleton className="h-44 rounded-2xl" />;
  if (profile.error || week.error) {
    return (
      <Problem
        title="Could not load this week"
        onRetry={() => {
          profile.refetch();
          week.refetch();
        }}
      />
    );
  }

  return (
    <section className="rounded-2xl bg-card p-5" aria-label="Weekly goal">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-muted-foreground">{words("thisWeek")}</h2>
          <p className="font-display text-5xl tabular-nums">
            <CountUp value={net} format={(n) => formatMoney(Math.round(n))} />
          </p>
          {goal !== null && <p className="mt-1 font-semibold tabular-nums text-muted-foreground">of {formatMoney(goal)} goal</p>}
        </div>
        {reached && (
          <motion.p
            initial={fresh ? { scale: 2.4, rotate: -24, opacity: 0 } : false}
            animate={{ scale: 1, rotate: -7, opacity: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 18, delay: fresh ? 0.6 : 0 }}
            key={fresh ? "fresh" : "seen"}
            className="mt-1 rounded-xl border-4 border-marigold bg-marigold px-3 py-2 text-center text-lg font-extrabold leading-tight text-ink"
          >
            Goal
            <br />
            reached
          </motion.p>
        )}
      </div>

      {goal !== null ? (
        <>
          <div
            role="progressbar"
            aria-label="Progress to weekly goal"
            aria-valuemin={0}
            aria-valuemax={goal}
            aria-valuenow={Math.max(0, Math.min(net, goal))}
            aria-valuetext={`${formatMoney(net)} of ${formatMoney(goal)}`}
            className="mt-4 h-5 overflow-hidden rounded-full bg-foreground/10"
          >
            <motion.div
              className={cn("h-full w-full origin-left rounded-full", reached ? "bg-marigold" : "bg-primary")}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: fraction }}
              transition={{ type: "spring", stiffness: 90, damping: 20 }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between gap-3">
            <p className="text-sm font-semibold tabular-nums">
              {reached ? `${formatMoney(net - goal)} over` : `${formatMoney(goal - net)} to go`}
            </p>
            <Button variant="ghost" className="-mr-3 min-h-touch px-3" onClick={() => setEditing(true)}>
              Change goal
            </Button>
          </div>
        </>
      ) : (
        <Button variant="outline" className="mt-4 w-full" onClick={() => setEditing(true)}>
          Set a weekly goal
        </Button>
      )}

      <GoalSheet open={editing} onOpenChange={setEditing} goal={goal} />
    </section>
  );
}
