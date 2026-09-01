"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Minus, Plus } from "@/components/icons";
import { BottomSheet, BottomSheetContent, BottomSheetDescription, BottomSheetHeader, BottomSheetTitle } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { formatMoney } from "@/lib/money/format-money";
import { WORKER_KEYS, workersApi } from "@/features/workers/api";
import { errorMessage } from "@/features/workers/components/format";

const MIN = 500;
const MAX = 100000;
const STEP = 500;

function GoalForm({ goal, onDone }: { goal: number | null; onDone: () => void }) {
  const queryClient = useQueryClient();
  const [value, setValue] = useState(goal ?? 5000);
  const clamp = (n: number) => Math.min(MAX, Math.max(MIN, n));
  const save = useMutation({
    mutationFn: (paise: number | null) => workersApi.updateGoal(paise),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: WORKER_KEYS.profile });
      toast.done("Saved");
      onDone();
    },
    onError: (error) => toast.problem(errorMessage(error, "Could not save the goal. Try again.")),
  });

  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <Button variant="secondary" className="h-16 w-16 p-0" aria-label="Lower goal" onClick={() => setValue(clamp(value - STEP))} disabled={value <= MIN}>
          <Minus className="h-7 w-7" />
        </Button>
        <output className="font-display text-5xl tabular-nums" aria-live="polite">
          {formatMoney(value)}
        </output>
        <Button variant="secondary" className="h-16 w-16 p-0" aria-label="Raise goal" onClick={() => setValue(clamp(value + STEP))} disabled={value >= MAX}>
          <Plus className="h-7 w-7" />
        </Button>
      </div>
      <input
        type="range"
        aria-label="Weekly goal in rupees"
        min={MIN}
        max={Math.max(50000, goal ?? 0)}
        step={STEP}
        value={value}
        onChange={(event) => setValue(Number(event.target.value))}
        className="my-6 h-11 w-full accent-primary"
      />
      <Button size="lg" className="w-full shrink-0" isLoading={save.isPending} onClick={() => save.mutate(Math.round(value * 100))}>
        Save goal
      </Button>
      {goal !== null && (
        <Button variant="ghost" className="mt-1 w-full shrink-0" disabled={save.isPending} onClick={() => save.mutate(null)}>
          Remove goal
        </Button>
      )}
    </>
  );
}

export function GoalSheet({ open, onOpenChange, goal }: { open: boolean; onOpenChange: (open: boolean) => void; goal: number | null }) {
  return (
    <BottomSheet open={open} onOpenChange={onOpenChange}>
      <BottomSheetContent>
        <BottomSheetHeader>
          <BottomSheetTitle>Weekly goal</BottomSheetTitle>
          <BottomSheetDescription>What you want to keep, Monday to Sunday, after expenses.</BottomSheetDescription>
        </BottomSheetHeader>
        <GoalForm goal={goal} onDone={() => onOpenChange(false)} />
      </BottomSheetContent>
    </BottomSheet>
  );
}
