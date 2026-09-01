"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Star } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { reviewsApi } from "../api";

function StarPicker({
  name,
  legend,
  value,
  onChange,
  large,
}: {
  name: string;
  legend: string;
  value: number;
  onChange: (value: number) => void;
  large?: boolean;
}) {
  return (
    <fieldset className={cn("flex items-center justify-between gap-3", large && "flex-col items-start gap-1")}>
      <legend className={cn("float-left text-sm font-semibold", large && "w-full text-base")}>{legend}</legend>
      <span className="flex">
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className={cn("cursor-pointer rounded-full p-1", large ? "text-4xl" : "text-2xl")}>
            <input
              type="radio"
              name={name}
              value={n}
              checked={value === n}
              onChange={() => onChange(n)}
              className="peer sr-only"
            />
            <Star
              weight="fill"
              className={cn(
                "transition-transform peer-focus-visible:scale-125 peer-active:scale-90",
                n <= value ? "text-marigold-deep" : "text-foreground/15"
              )}
            />
            <span className="sr-only">
              {n} out of 5
            </span>
          </label>
        ))}
      </span>
    </fieldset>
  );
}

export function ReviewDialog({
  jobId,
  workerName,
  open,
  onOpenChange,
  onPosted,
}: {
  jobId: string;
  workerName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPosted?: () => void;
}) {
  const queryClient = useQueryClient();
  const [scores, setScores] = useState({ overall: 0, quality: 0, punctuality: 0, communication: 0 });
  const [comment, setComment] = useState("");
  const set = (key: keyof typeof scores) => (value: number) => setScores((s) => ({ ...s, [key]: value }));

  const submit = useMutation({
    mutationFn: () =>
      reviewsApi.submitReview(jobId, {
        overallRating: scores.overall,
        qualityRating: scores.quality || undefined,
        punctualityRating: scores.punctuality || undefined,
        communicationRating: scores.communication || undefined,
        comment: comment.trim() || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workers", "profile"] });
      queryClient.invalidateQueries({ queryKey: ["reviews"] });
      onOpenChange(false);
      onPosted?.();
      toast.done("Review posted. Thank you.");
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>How did {workerName} do?</DialogTitle>
          <DialogDescription>Your review is public. Your name is not shown with it.</DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (scores.overall) submit.mutate();
          }}
        >
          <StarPicker name="overall" legend="Overall" value={scores.overall} onChange={set("overall")} large />
          <div className="space-y-1 border-y py-2">
            <StarPicker name="quality" legend="Quality of work" value={scores.quality} onChange={set("quality")} />
            <StarPicker name="punctuality" legend="On time" value={scores.punctuality} onChange={set("punctuality")} />
            <StarPicker
              name="communication"
              legend="Easy to talk to"
              value={scores.communication}
              onChange={set("communication")}
            />
          </div>
          <label className="block space-y-1.5">
            <span className="text-sm font-semibold">In your words (optional)</span>
            <Textarea value={comment} maxLength={1000} onChange={(e) => setComment(e.target.value)} />
          </label>
          {submit.isError && (
            <p role="alert" className="text-sm font-semibold text-destructive">
              Your review was not posted. {submit.error.message}
            </p>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Not now
            </Button>
            <Button type="submit" disabled={!scores.overall} isLoading={submit.isPending}>
              {scores.overall ? "Post review" : "Pick a star rating"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
