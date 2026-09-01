"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { ToolArt } from "@/components/three/tool-art";
import { spring } from "@/components/motion";
import type { Job } from "../../types";
import { firstName, personFor } from "../../words";

const REASONS: Record<string, string> = {
  NO_ELIGIBLE_WORKERS:
    "Nobody who does this work is available near this address right now. Try a later time, or check the address.",
  ALL_ELIGIBLE_WORKERS_EXHAUSTED:
    "We asked the people near you and none of them could take it. A different time often helps.",
  MATCHING_TIMEOUT: "The search time ran out before anyone accepted. You can send it again.",
};

export function AcceptedPanel({ job }: { job: Job }) {
  const who = firstName(job.worker?.name) || `A ${personFor(job.categorySlug || job.category)}`;
  return (
    <Panel tone="marigold" className="text-center">
      <motion.div initial={{ scale: 0.6, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={spring}>
        <ToolArt trade={job.categorySlug || job.category} priority className="mx-auto h-40 w-40" sizes="160px" />
      </motion.div>
      <h1 className="font-display mt-4 text-4xl sm:text-5xl" role="status">
        {who} said yes
      </h1>
      <p className="mx-auto mt-3 max-w-[36ch]">Your job is booked. Follow along, message them or call from the job page.</p>
      <Button asChild size="lg" className="mt-6 w-full bg-ink text-white hover:bg-ink/85 sm:w-auto">
        <Link href={`/customer/jobs/${job.id}`}>Open the job</Link>
      </Button>
    </Panel>
  );
}

export function ExpiredPanel({ job, reason, onTryAgain }: { job: Job; reason?: string | null; onTryAgain: () => void }) {
  return (
    <Panel tone="sky">
      <ToolArt trade={job.categorySlug || job.category} className="h-28 w-28" sizes="112px" />
      <h1 className="font-display mt-4 text-4xl">Nobody was free this time</h1>
      <p className="mt-3 max-w-[46ch]">
        {(reason && REASONS[reason]) || "Nobody accepted before the search closed. You can send the job again."}
      </p>
      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <Button size="lg" className="bg-ink text-white hover:bg-ink/85" onClick={onTryAgain}>
          Change the time and resend
        </Button>
        <Button asChild variant="outline" className="border-ink/30 text-ink hover:border-ink sm:h-14">
          <Link href="/customer/jobs">Back to my jobs</Link>
        </Button>
      </div>
    </Panel>
  );
}

export function CancelledPanel() {
  return (
    <Panel>
      <h1 className="font-display text-4xl">Booking cancelled</h1>
      <p className="mt-3 text-muted-foreground">We have stopped asking people. Nobody is coming for this job.</p>
      <Button asChild size="lg" className="mt-6 w-full sm:w-auto">
        <Link href="/customer/jobs/new">Book something else</Link>
      </Button>
    </Panel>
  );
}
