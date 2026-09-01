"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Star } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { reviewsApi } from "@/features/reviews/api";
import { cn } from "@/lib/utils";
import { errorMessage } from "../format";

export function RateCustomer({ jobId, open, onOpenChange }: { jobId: string; open: boolean; onOpenChange: (open: boolean) => void }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const submit = useMutation({
    mutationFn: () =>
      reviewsApi.submitReview(jobId, {
        overallRating: rating,
        qualityRating: rating,
        punctualityRating: rating,
        communicationRating: rating,
        comment: comment.trim(),
      }),
    onSuccess: () => {
      toast.done("Rating sent");
      onOpenChange(false);
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Rate your customer</DialogTitle>
          <DialogDescription>How was it to work for them?</DialogDescription>
        </DialogHeader>
        {submit.error && (
          <p role="alert" className="rounded-xl border-2 border-destructive/40 p-3 font-semibold text-destructive">
            {errorMessage(submit.error, "Could not send the rating. Try again.")}
          </p>
        )}
        <fieldset>
          <legend className="sr-only">Stars out of five</legend>
          <div className="flex justify-between">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                aria-label={`${value} star${value === 1 ? "" : "s"}`}
                aria-pressed={value === rating}
                onClick={() => setRating(value)}
                className="flex h-14 w-14 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Star weight={value <= rating ? "fill" : "bold"} className={cn("h-10 w-10", value <= rating ? "text-marigold" : "text-muted-foreground")} />
              </button>
            ))}
          </div>
        </fieldset>
        <Textarea
          aria-label="Comment, optional"
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          maxLength={1000}
          placeholder="Anything to add? (optional)"
          rows={3}
        />
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button disabled={rating === 0} isLoading={submit.isPending} onClick={() => submit.mutate()}>
            Send rating
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
