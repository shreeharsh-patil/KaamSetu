import type { ReactNode } from "react";
import { PriceDisplay } from "@/components/shared/price-display";
import { SectionHead } from "@/components/ui/panel";
import { friendlyDateTime } from "../../format";
import type { Job } from "../../types";

export function JobFacts({ job }: { job: Job }) {
  return (
    <section aria-labelledby="details">
      <SectionHead id="details" title="Details" />
      <dl>
        <Fact label="Problem">
          <span className="whitespace-pre-wrap">{job.description}</span>
        </Fact>
        {job.images.length > 0 && (
          <Fact label="Photos">
            {job.images.length} {job.images.length === 1 ? "photo" : "photos"} sent to the worker
          </Fact>
        )}
        <Fact label="Address">
          {job.location.addressLine}, {job.location.city} {job.location.pincode}
        </Fact>
        <Fact label="Asked for">
          {friendlyDateTime(job.preferredTime)}
          {job.urgency === "EMERGENCY" && <span className="font-semibold text-destructive">, emergency</span>}
        </Fact>
        <Fact label="Estimated price">
          {job.estimatedPrice ? <PriceDisplay amount={job.estimatedPrice} /> : "Not set. Agree it with your worker."}
        </Fact>
        <Fact label="Booking number">
          <span className="tabular-nums">{job.id.slice(-8).toUpperCase()}</span>
        </Fact>
      </dl>
    </section>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 border-b border-border py-3 last:border-b-0 sm:grid-cols-[140px_1fr] sm:gap-4">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-words font-medium">{children}</dd>
    </div>
  );
}
