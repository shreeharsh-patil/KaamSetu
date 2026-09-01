"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { REPORT_REASONS, reportsApi, type ReportReason } from "./api";

export function ReportDialog({
  userId,
  name,
  open,
  onOpenChange,
}: {
  userId: string;
  name: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [reason, setReason] = useState<ReportReason | "">("");
  const [details, setDetails] = useState("");
  const [tried, setTried] = useState(false);

  const report = useMutation({
    mutationFn: () => reportsApi.reportUser(userId, reason as ReportReason, details.trim()),
    onSuccess: () => {
      setReason("");
      setDetails("");
      setTried(false);
      onOpenChange(false);
      toast.done("Report sent. Our team will look at it.");
    },
  });

  const missingReason = tried && !reason;
  const tooShort = tried && details.trim().length < 5;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Report {name}</DialogTitle>
          <DialogDescription>Only KaamSetu staff see this. {name} is not told who reported.</DialogDescription>
        </DialogHeader>
        <form
          noValidate
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            setTried(true);
            if (reason && details.trim().length >= 5) report.mutate();
          }}
        >
          <div className="space-y-1.5">
            <label htmlFor="report-reason" className="text-sm font-semibold">
              What is wrong?
            </label>
            <Select
              id="report-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value as ReportReason)}
              error={missingReason ? "Pick a reason." : undefined}
            >
              <option value="" disabled>
                Pick a reason
              </option>
              {REPORT_REASONS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="report-details" className="text-sm font-semibold">
              What happened?
            </label>
            <Textarea
              id="report-details"
              value={details}
              maxLength={2000}
              onChange={(e) => setDetails(e.target.value)}
              error={tooShort ? "Write at least a few words." : undefined}
            />
          </div>
          {report.isError && (
            <p role="alert" className="text-sm font-semibold text-destructive">
              The report was not sent. {report.error.message}
            </p>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="destructive" isLoading={report.isPending}>
              Send report
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
