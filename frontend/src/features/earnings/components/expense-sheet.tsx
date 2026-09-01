"use client";

import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { BottomSheet, BottomSheetContent, BottomSheetDescription, BottomSheetHeader, BottomSheetTitle } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { formatMoney } from "@/lib/money/format-money";
import { cn } from "@/lib/utils";
import { errorMessage } from "@/features/workers/components/format";
import { useWords } from "@/features/workers/components/words";
import { earningsApi } from "../api";
import { EARNINGS_KEYS } from "../keys";
import type { ExpenseCategory } from "../types";

export const EXPENSE_LABELS: Record<ExpenseCategory, string> = {
  MATERIAL: "Material",
  FUEL: "Petrol",
  TOOL: "Tools",
  PARKING: "Parking",
  PLATFORM_FEE: "Platform fee",
  OTHER: "Other",
};

function ExpenseForm({ jobId, onDone }: { jobId?: string; onDone: () => void }) {
  const queryClient = useQueryClient();
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<ExpenseCategory>("MATERIAL");
  const [note, setNote] = useState("");
  const valid = /^\d{1,7}(\.\d{1,2})?$/.test(amount) && Number(amount) > 0;

  const save = useMutation({
    mutationFn: () =>
      earningsApi.createExpense({ amount: Number(amount), category, note: note.trim() || EXPENSE_LABELS[category], jobId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EARNINGS_KEYS.all });
      toast.done(`${formatMoney(Number(amount))} expense saved`);
      onDone();
    },
    onError: (error) => toast.problem(errorMessage(error, "Could not save the expense. Try again.")),
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (valid && !save.isPending) save.mutate();
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="flex items-center gap-2 border-b-4 border-primary pb-2">
        <span aria-hidden className="font-display text-5xl text-muted-foreground">₹</span>
        <input
          autoFocus
          inputMode="decimal"
          aria-label="Amount in rupees"
          placeholder="0"
          value={amount}
          onChange={(event) => setAmount(event.target.value.replace(/[^\d.]/g, ""))}
          className="w-full min-w-0 bg-transparent font-display text-5xl tabular-nums outline-none placeholder:text-muted-foreground/40"
        />
      </div>
      {amount && !valid && <p role="alert" className="text-sm font-semibold text-destructive">Enter an amount above zero, with up to two decimals.</p>}
      <fieldset>
        <legend className="mb-2 font-semibold">Spent on</legend>
        <div className="grid grid-cols-3 gap-2">
          {(Object.keys(EXPENSE_LABELS) as ExpenseCategory[]).map((key) => (
            <label
              key={key}
              className={cn(
                "flex min-h-[52px] cursor-pointer items-center justify-center rounded-xl px-2 text-center text-sm font-bold has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                category === key ? "bg-primary text-primary-foreground" : "bg-secondary"
              )}
            >
              <input type="radio" name="category" value={key} checked={category === key} onChange={() => setCategory(key)} className="sr-only" />
              {EXPENSE_LABELS[key]}
            </label>
          ))}
        </div>
      </fieldset>
      <Input aria-label="Note" placeholder="Note, if you want one" maxLength={500} value={note} onChange={(event) => setNote(event.target.value)} />
      <Button type="submit" size="lg" className="w-full" disabled={!valid} isLoading={save.isPending}>
        Save expense
      </Button>
    </form>
  );
}

export function ExpenseSheet({ open, onOpenChange, jobId }: { open: boolean; onOpenChange: (open: boolean) => void; jobId?: string }) {
  const words = useWords();
  return (
    <BottomSheet open={open} onOpenChange={onOpenChange}>
      <BottomSheetContent>
        <BottomSheetHeader>
          <BottomSheetTitle>{words("addExpense")}</BottomSheetTitle>
          <BottomSheetDescription>{jobId ? "Counted against this job." : "Taken off your earnings."}</BottomSheetDescription>
        </BottomSheetHeader>
        <ExpenseForm jobId={jobId} onDone={() => onOpenChange(false)} />
      </BottomSheetContent>
    </BottomSheet>
  );
}
