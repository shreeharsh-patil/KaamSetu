"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { Trash2 } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { SectionHead } from "@/components/ui/panel";
import { toast } from "@/components/ui/toast";
import { errorMessage, formatDay } from "@/features/workers/components/format";
import { formatMoney } from "@/lib/money/format-money";
import { earningsApi } from "../api";
import { EARNINGS_KEYS } from "../keys";
import type { EarningsJobItem, ExpenseItem } from "../types";
import { EXPENSE_LABELS } from "./expense-sheet";

const SHOWN = 8;

export function JobEarnings({ jobs }: { jobs: EarningsJobItem[] }) {
  const [all, setAll] = useState(false);
  return (
    <section>
      <SectionHead title="Jobs paid" />
      {jobs.length === 0 ? (
        <p className="border-y border-border py-5 text-muted-foreground">No job money in this period.</p>
      ) : (
        <ul className="divide-y divide-border border-y border-border">
          {jobs.slice(0, all ? undefined : SHOWN).map((job) => (
            <li key={job.id}>
              <Link href={`/worker/jobs/${job.id}`} className="flex items-center justify-between gap-4 py-3.5">
                <span className="min-w-0">
                  <span className="block truncate text-lg font-semibold">{job.jobTitle}</span>
                  <span className="block text-sm text-muted-foreground">
                    {formatDay(job.completedAt)}
                    {job.expenses > 0 ? `, ${formatMoney(job.expenses)} spent on it` : ""}
                  </span>
                </span>
                <span className="shrink-0 font-display text-2xl tabular-nums">{formatMoney(job.amount)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {!all && jobs.length > SHOWN && (
        <Button variant="ghost" className="mt-2 w-full" onClick={() => setAll(true)}>
          Show all {jobs.length} jobs
        </Button>
      )}
    </section>
  );
}

export function ExpenseList({ expenses, onAdd }: { expenses: ExpenseItem[]; onAdd: () => void }) {
  const queryClient = useQueryClient();
  const [all, setAll] = useState(false);
  const [removing, setRemoving] = useState<ExpenseItem | null>(null);
  const remove = useMutation({
    mutationFn: (id: string) => earningsApi.deleteExpense(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EARNINGS_KEYS.all });
      toast.done("Expense removed");
    },
    onError: (error) => toast.problem(errorMessage(error, "Could not remove the expense. Try again.")),
  });

  return (
    <section>
      <SectionHead title="Expenses">
        <button type="button" onClick={onAdd} className="min-h-touch font-semibold underline underline-offset-4">
          Add
        </button>
      </SectionHead>
      {expenses.length === 0 ? (
        <p className="border-y border-border py-5 text-muted-foreground">Nothing spent in this period. Add material or petrol to see what you really keep.</p>
      ) : (
        <ul className="divide-y divide-border border-y border-border">
          {expenses.slice(0, all ? undefined : SHOWN).map((expense) => (
            <li key={expense.id} className="flex items-center gap-2 py-2">
              <span className="min-w-0 flex-1">
                <span className="block truncate text-lg font-semibold">{expense.note || EXPENSE_LABELS[expense.category]}</span>
                <span className="block text-sm text-muted-foreground">
                  {EXPENSE_LABELS[expense.category]}, {formatDay(expense.createdAt)}
                </span>
              </span>
              <span className="shrink-0 text-lg font-bold tabular-nums">{formatMoney(expense.amount)}</span>
              <Button
                variant="ghost"
                size="icon"
                className="h-12 w-12 shrink-0 text-muted-foreground"
                aria-label={`Remove ${expense.note || EXPENSE_LABELS[expense.category]}`}
                disabled={remove.isPending}
                onClick={() => setRemoving(expense)}
              >
                <Trash2 className="h-5 w-5" />
              </Button>
            </li>
          ))}
        </ul>
      )}
      {!all && expenses.length > SHOWN && (
        <Button variant="ghost" className="mt-2 w-full" onClick={() => setAll(true)}>
          Show all {expenses.length} expenses
        </Button>
      )}
      <ConfirmDialog
        open={removing !== null}
        onOpenChange={(open) => !open && setRemoving(null)}
        title="Remove this expense?"
        description={removing ? `${formatMoney(removing.amount)} for ${removing.note || EXPENSE_LABELS[removing.category]}` : ""}
        confirmText="Remove"
        cancelText="Keep"
        variant="destructive"
        onConfirm={() => {
          if (removing) remove.mutate(removing.id);
          setRemoving(null);
        }}
      />
    </section>
  );
}
