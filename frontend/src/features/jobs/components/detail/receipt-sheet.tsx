import type { ReactNode } from "react";
import { formatINR } from "@/lib/utils";
import { fullDate } from "../../format";
import type { Job } from "../../types";

/** Printing shows the sheet alone, whatever chrome the app has around it. */
const PRINT_CSS = `@media print {
  body * { visibility: hidden; }
  #receipt, #receipt * { visibility: visible; }
  #receipt { position: absolute; inset: 0 0 auto 0; margin: 0; max-width: none; border: 0; }
  @page { margin: 14mm; }
}`;

/** Always ink on white, in both themes, so it prints as it looks. */
export function ReceiptSheet({ job, completedAt }: { job: Job; completedAt: string }) {
  return (
    <article id="receipt" className="rounded-3xl border border-border bg-white p-6 text-ink sm:p-10">
      <style>{PRINT_CSS}</style>
      <header className="flex flex-wrap items-end justify-between gap-4 border-b-4 border-ink pb-5">
        <div>
          <p className="text-lg font-bold">KaamSetu</p>
          <h1 className="font-display mt-1 text-4xl">Job receipt</h1>
        </div>
        <dl className="text-sm sm:text-right">
          <dt className="text-ink/60">Booking number</dt>
          <dd className="text-lg font-bold tabular-nums">{job.id.slice(-8).toUpperCase()}</dd>
        </dl>
      </header>

      <dl className="mt-2">
        <Line label="Work">
          {job.title}
          <span className="block text-sm font-normal text-ink/70">{job.category}</span>
        </Line>
        <Line label="Details">
          <span className="whitespace-pre-wrap font-normal">{job.description}</span>
        </Line>
        {job.worker && <Line label="Done by">{job.worker.name}</Line>}
        <Line label="For">{job.customer.name}</Line>
        <Line label="At">
          {job.location.addressLine}, {job.location.city}, {job.location.state} {job.location.pincode}
        </Line>
        <Line label="Booked">{fullDate(job.createdAt)}</Line>
        <Line label="Finished">{fullDate(completedAt)}</Line>
      </dl>

      <div className="mt-4 flex items-end justify-between gap-4 rounded-2xl border-2 border-ink p-5">
        <p className="font-semibold">Price on the booking</p>
        <p className="font-display text-3xl tabular-nums">
          {job.estimatedPrice ? formatINR(job.estimatedPrice) : "Not recorded"}
        </p>
      </div>

      <p className="mt-5 text-sm text-ink/70">
        This records a job booked through KaamSetu. It is not a tax invoice or proof of payment. Ask your worker for a
        bill if you need one.
      </p>
    </article>
  );
}

function Line({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[96px_1fr] gap-4 border-b border-ink/15 py-3">
      <dt className="text-sm text-ink/60">{label}</dt>
      <dd className="min-w-0 break-words font-semibold">{children}</dd>
    </div>
  );
}
