"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { formatMoneyFromPaise, rupeesToPaise } from "@/lib/money/format-money";
import { adminApi } from "../api";
import { formatDateTime, sentence } from "../format";
import { usePeople } from "../use-lookups";
import type { AdminDispute } from "../types";
import { StateBadge } from "./account-badge";
import { DetailSheet, EvidenceLinks, Facts, SheetSection } from "./detail-sheet";
import { JobFacts } from "./job-facts";

const OUTCOMES = [
  { value: "RESOLVED", label: "Uphold", effect: "A job on hold is marked completed." },
  { value: "REJECTED", label: "Reject", effect: "A job on hold is cancelled." },
] as const;

function paiseOrNull(rupees: string): number | null {
  try {
    return rupeesToPaise(rupees);
  } catch {
    return null;
  }
}

function ResolveForm({ dispute, onDone }: { dispute: AdminDispute; onDone: () => void }) {
  const queryClient = useQueryClient();
  const [outcome, setOutcome] = useState<"RESOLVED" | "REJECTED">("RESOLVED");
  const [summary, setSummary] = useState("");
  const [refund, setRefund] = useState("");
  const job = useQuery({ queryKey: ["admin", "job", dispute.jobId], queryFn: () => adminApi.getJob(dispute.jobId), retry: false });

  // A refund is recorded against the other party's ledger, so it only makes
  // sense when the customer raised the dispute against the worker.
  const canRefund = outcome === "RESOLVED" && job.data?.customerId === dispute.initiatorId;
  const refundPaise = canRefund && refund.trim() ? paiseOrNull(refund) : undefined;
  const ready = summary.trim().length >= 5 && refundPaise !== null;

  const resolve = useMutation({
    mutationFn: () =>
      adminApi.resolveDispute(dispute.id, {
        status: outcome,
        summary: summary.trim(),
        refundPaise: refundPaise ?? undefined,
        actionTaken: refundPaise ? "REFUND_CUSTOMER" : undefined,
      }),
    onSuccess: async () => {
      toast.done(outcome === "RESOLVED" ? "Dispute upheld" : "Dispute rejected");
      onDone();
      await queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
    onError: (e) => toast.problem(e instanceof Error ? e.message : "The decision did not save. Try again."),
  });

  return (
    <form
      className="mt-5 space-y-3 rounded-2xl bg-muted p-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (ready) resolve.mutate();
      }}
    >
      <fieldset>
        <legend className="mb-2 font-bold">Decide</legend>
        <div className="grid grid-cols-2 gap-2">
          {OUTCOMES.map((o) => (
            <label
              key={o.value}
              className={`cursor-pointer rounded-xl border-2 bg-card p-3 text-sm has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring ${
                outcome === o.value ? "border-primary" : "border-transparent"
              }`}
            >
              <input
                type="radio"
                name="outcome"
                className="sr-only"
                checked={outcome === o.value}
                onChange={() => setOutcome(o.value)}
              />
              <span className="block text-base font-bold">{o.label}</span>
              <span className="text-muted-foreground">{o.effect}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="block">
        <span className="mb-1 block font-semibold">What was decided, and why</span>
        <Textarea rows={3} maxLength={1000} value={summary} onChange={(e) => setSummary(e.target.value)} />
      </label>
      {canRefund && (
        <label className="block">
          <span className="mb-1 block font-semibold">Refund to customer, in rupees (optional)</span>
          <Input
            id="refund"
            inputMode="decimal"
            value={refund}
            onChange={(e) => setRefund(e.target.value)}
            error={refundPaise === null ? "Enter an amount above zero, with at most two decimals." : undefined}
          />
        </label>
      )}
      <Button type="submit" className="w-full" disabled={!ready} isLoading={resolve.isPending}>
        {refundPaise ? `Uphold and refund ${formatMoneyFromPaise(refundPaise)}` : outcome === "RESOLVED" ? "Uphold dispute" : "Reject dispute"}
      </Button>
    </form>
  );
}

export function DisputeSheet({ dispute, onClose }: { dispute: AdminDispute | null; onClose: () => void }) {
  const { nameOf, userById } = usePeople();
  const [current, setCurrent] = useState(dispute);

  // Keep the last dispute on screen while the sheet slides away.
  useEffect(() => {
    if (dispute) setCurrent(dispute);
  }, [dispute]);

  const d = dispute ?? current;
  const party = (id: string) => [nameOf(id), userById.get(id)?.phone].filter((v, i, all) => v && all.indexOf(v) === i).join(", ");
  const open = d?.status === "OPEN" || d?.status === "UNDER_REVIEW";

  return (
    <DetailSheet
      open={Boolean(dispute)}
      onClose={onClose}
      title={d ? sentence(d.reason) : ""}
      description={d ? `Raised ${formatDateTime(d.createdAt)}` : undefined}
    >
      {d && (
        <>
          <p className="whitespace-pre-wrap break-words">{d.description}</p>
          <div className="mt-3">
            <Facts
              items={[
                ["Status", <StateBadge key="s" value={d.status} />],
                ["Raised by", party(d.initiatorId)],
                ["Against", party(d.respondentId)],
              ]}
            />
          </div>
          {d.evidence && d.evidence.length > 0 && (
            <SheetSection title="Evidence">
              <EvidenceLinks links={d.evidence.map((url) => ({ url }))} />
            </SheetSection>
          )}
          {d.resolution && (
            <SheetSection title="Decision">
              <p className="whitespace-pre-wrap break-words">{d.resolution.summary}</p>
              {d.resolution.refundPaise ? (
                <p className="mt-1 font-semibold">Refunded {formatMoneyFromPaise(d.resolution.refundPaise)}</p>
              ) : null}
            </SheetSection>
          )}
          {open && <ResolveForm key={d.id} dispute={d} onDone={onClose} />}
          <SheetSection title="The job">
            <JobFacts jobId={d.jobId} timeline />
          </SheetSection>
        </>
      )}
    </DetailSheet>
  );
}
