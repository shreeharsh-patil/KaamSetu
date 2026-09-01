"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ChevronRight } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { Swap } from "@/components/motion";
import { QUERY_KEYS } from "@/lib/api/query-keys";
import { DISPUTE_KEYS, DISPUTE_REASONS, disputesApi, reasonLabel, type DisputeReason } from "../api";

const MIN = 10;

/** Two questions: what kind of problem, then what happened. */
export function ReportProblemDialog({
  jobId,
  open,
  onOpenChange,
  pausesJob,
}: {
  jobId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The job is still under way, so reporting moves it to "under review". */
  pausesJob: boolean;
}) {
  const queryClient = useQueryClient();
  const [reason, setReason] = useState<DisputeReason | null>(null);
  const [description, setDescription] = useState("");

  const send = useMutation({
    mutationFn: () => disputesApi.create({ jobId, reason: reason!, description: description.trim() }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: DISPUTE_KEYS.all });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.JOBS.DETAIL(jobId) });
      void queryClient.invalidateQueries({ queryKey: ["jobs"] });
      onOpenChange(false);
      setReason(null);
      setDescription("");
      toast.done("Problem reported");
    },
  });

  const left = MIN - description.trim().length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{reason ? reasonLabel(reason) : "What went wrong?"}</DialogTitle>
          <DialogDescription>
            {reason ? "Tell us what happened. Dates, times and amounts help." : "Your report goes to the KaamSetu team."}
          </DialogDescription>
        </DialogHeader>

        <Swap id={reason ? "describe" : "reason"} direction={reason ? 1 : -1}>
          {!reason ? (
            <ul>
              {DISPUTE_REASONS.map((item) => (
                <li key={item.id} className="border-b border-border last:border-b-0">
                  <button type="button" onClick={() => setReason(item.id)} className="flex w-full items-center gap-3 rounded-lg py-3 text-left">
                    <span className="flex-1">
                      <span className="block font-bold">{item.label}</span>
                      <span className="block text-sm text-muted-foreground">{item.note}</span>
                    </span>
                    <ChevronRight className="h-5 w-5 shrink-0" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (left <= 0) send.mutate();
              }}
              className="space-y-3"
            >
              <label htmlFor="what-happened" className="sr-only">
                What happened
              </label>
              <Textarea
                id="what-happened"
                rows={5}
                maxLength={2000}
                autoFocus
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              <p className="text-sm text-muted-foreground">
                {left > 0 ? `${left} more ${left === 1 ? "character" : "characters"} needed.` : "Ready to send."}
                {pausesJob && " Sending this pauses the job while it is reviewed."}
              </p>
              {send.isError && (
                <p role="alert" className="font-semibold text-destructive">
                  {send.error instanceof Error ? send.error.message : "Your report was not sent. Try again."}
                </p>
              )}
              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <Button type="button" variant="ghost" onClick={() => setReason(null)}>
                  Back
                </Button>
                <Button type="submit" disabled={left > 0} isLoading={send.isPending}>
                  Send report
                </Button>
              </div>
            </form>
          )}
        </Swap>
      </DialogContent>
    </Dialog>
  );
}
