"use client";

import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { adminApi } from "../api";
import { formatDateTime, sentence } from "../format";
import { usePeople } from "../use-lookups";
import type { AdminReport, ReportStatus } from "../types";
import { StateBadge } from "./account-badge";
import { DetailSheet, EvidenceLinks, Facts, SheetSection } from "./detail-sheet";
import { JobFacts } from "./job-facts";
import { SuspendControl } from "./user-actions";

export const REPORT_STATUS_LABEL: Record<ReportStatus, string> = {
  PENDING: "New",
  INVESTIGATING: "Investigating",
  RESOLVED: "Resolved",
  DISMISSED: "Dismissed",
};

const DONE: Record<string, string> = {
  INVESTIGATING: "Marked as being investigated",
  RESOLVED: "Report resolved",
  DISMISSED: "Report dismissed",
};

export function ReportSheet({ report, onClose }: { report: AdminReport | null; onClose: () => void }) {
  const queryClient = useQueryClient();
  const { nameOf, userById } = usePeople();
  const [current, setCurrent] = useState(report);
  const [note, setNote] = useState("");

  useEffect(() => {
    if (report) setCurrent(report);
  }, [report]);
  useEffect(() => {
    setNote(report?.resolutionNotes ?? "");
  }, [report?.id, report?.resolutionNotes]);

  const r = report ?? current;

  const update = useMutation({
    mutationFn: (status: ReportStatus) => adminApi.updateReport(r!.id, status, note.trim() || undefined),
    onSuccess: async (_, status) => {
      toast.done(DONE[status] ?? "Saved");
      onClose();
      await queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
    onError: (e) => toast.problem(e instanceof Error ? e.message : "The report did not save. Try again."),
  });

  const open = r?.status === "PENDING" || r?.status === "INVESTIGATING";
  const hasNote = note.trim().length >= 3;
  const subject = r?.targetType === "USER" ? userById.get(r.targetId) : undefined;
  const busy = (status: ReportStatus) => update.isPending && update.variables === status;

  return (
    <DetailSheet
      open={Boolean(report)}
      onClose={onClose}
      title={r ? sentence(r.reason) : ""}
      description={r ? `${sentence(r.targetType)} reported ${formatDateTime(r.createdAt)}` : undefined}
      footer={
        open && (
          <>
            {r.status === "PENDING" && (
              <Button
                variant="ghost"
                className="mr-auto px-4"
                isLoading={busy("INVESTIGATING")}
                disabled={update.isPending}
                onClick={() => update.mutate("INVESTIGATING")}
              >
                Investigate
              </Button>
            )}
            <Button
              variant="outline"
              isLoading={busy("DISMISSED")}
              disabled={!hasNote || update.isPending}
              onClick={() => update.mutate("DISMISSED")}
            >
              Dismiss
            </Button>
            <Button isLoading={busy("RESOLVED")} disabled={!hasNote || update.isPending} onClick={() => update.mutate("RESOLVED")}>
              Resolve
            </Button>
          </>
        )
      }
    >
      {r && (
        <>
          <p className="whitespace-pre-wrap break-words">{r.description}</p>
          <div className="mt-3">
            <Facts
              items={[
                ["Status", <StateBadge key="s" value={r.status} label={REPORT_STATUS_LABEL[r.status]} />],
                ["Reported by", nameOf(r.reporterId)],
                ["Reporter phone", userById.get(r.reporterId)?.phone === nameOf(r.reporterId) ? null : userById.get(r.reporterId)?.phone],
                ["About", r.targetType === "USER" ? nameOf(r.targetId) : sentence(r.targetType)],
                ["Their phone", subject && subject.phone !== nameOf(subject.id) ? subject.phone : null],
                ["Their account", subject ? <StateBadge key="a" value={subject.status} /> : null],
                ["Reference", r.targetType === "MESSAGE" || r.targetType === "REVIEW" ? r.targetId : null],
                ["Closed", r.resolvedAt && !open ? formatDateTime(r.resolvedAt) : null],
              ]}
            />
          </div>
          {r.evidence && r.evidence.length > 0 && (
            <SheetSection title="Evidence">
              <EvidenceLinks links={r.evidence.map((url) => ({ url }))} />
            </SheetSection>
          )}
          {open ? (
            <SheetSection title="Your note">
              <Textarea
                aria-label="Your note"
                rows={3}
                maxLength={1000}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                helperText="Needed to resolve or dismiss. Say what you checked and did."
              />
            </SheetSection>
          ) : (
            r.resolutionNotes && (
              <SheetSection title="Note">
                <p className="whitespace-pre-wrap break-words">{r.resolutionNotes}</p>
              </SheetSection>
            )
          )}
          {subject && (
            <div className="mt-5">
              <SuspendControl key={subject.id} userId={subject.id} status={subject.status} name={nameOf(subject.id)} />
            </div>
          )}
          {r.targetType === "JOB" && (
            <SheetSection title="The job">
              <JobFacts jobId={r.targetId} />
            </SheetSection>
          )}
        </>
      )}
    </DetailSheet>
  );
}
