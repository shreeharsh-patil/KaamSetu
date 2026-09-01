import { Badge } from "@/components/ui/badge";
import { friendlyDay } from "@/features/jobs/format";
import { formatINR } from "@/lib/utils";
import { DISPUTE_STATUS_LABEL, isOpenDispute, reasonLabel, type Dispute } from "../api";

/** One reported problem: what it was, where it stands, and the answer if there is one. */
export function DisputeSummary({ dispute }: { dispute: Dispute }) {
  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <h3 className="text-lg font-bold">{reasonLabel(dispute.reason)}</h3>
        <Badge variant={isOpenDispute(dispute) ? "destructive" : "secondary"}>{DISPUTE_STATUS_LABEL[dispute.status]}</Badge>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">Reported {friendlyDay(dispute.createdAt).toLowerCase()}</p>
      <p className="mt-2 whitespace-pre-wrap break-words">{dispute.description}</p>
      {dispute.resolution && (
        <div className="mt-3 rounded-xl bg-sky p-4 text-ink">
          <p className="font-semibold">Our answer</p>
          <p className="mt-1">{dispute.resolution.summary}</p>
          {dispute.resolution.actionTaken && <p className="mt-1 text-sm">{dispute.resolution.actionTaken}</p>}
          {dispute.resolution.refundPaise ? (
            <p className="mt-1 text-sm font-semibold">Refund recorded: {formatINR(dispute.resolution.refundPaise / 100)}</p>
          ) : null}
        </div>
      )}
    </div>
  );
}
