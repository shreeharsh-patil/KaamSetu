"use client";

import { useState } from "react";
import Link from "next/link";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { StatusBadge } from "@/components/shared/status-badge";
import { ToolArt } from "@/components/three/tool-art";
import { Button } from "@/components/ui/button";
import type { Job } from "@/features/jobs/types";
import { formatWhen, jobTrade } from "./format";
import { NEXT_STEP, useAdvanceJob } from "./use-advance-job";
import { useWords } from "./words";

export function CurrentJob({ job }: { job: Job }) {
  const words = useWords();
  const advance = useAdvanceJob(job.id);
  const [confirming, setConfirming] = useState(false);
  const step = NEXT_STEP[job.status];

  return (
    <section aria-label="Your current job" className="rounded-3xl bg-enamel p-5 text-white sm:p-7">
      <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1">
          <StatusBadge status={job.status} className="bg-white text-ink dark:bg-white dark:text-ink" />
          <h2 className="mt-2 text-2xl font-bold leading-tight">{job.title}</h2>
          <p className="mt-1 text-white/85">
            {job.customer.name}, {job.location.city}
          </p>
          <p className="text-white/85">{formatWhen(job.preferredTime)}</p>
        </div>
        <ToolArt trade={jobTrade(job.category, job.title)} className="h-24 w-24 shrink-0" sizes="96px" priority />
      </div>
      {step && (
        <Button
          variant="accent"
          className="mt-5 h-16 w-full text-xl"
          isLoading={advance.isPending}
          onClick={() => (step.action === "complete" ? setConfirming(true) : advance.mutate(step))}
        >
          {words(step.word)}
        </Button>
      )}
      <Link href={`/worker/jobs/${job.id}`} className="mt-2 flex min-h-touch items-center justify-center font-semibold underline underline-offset-4">
        Address, directions and chat
      </Link>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Is the work finished?"
        description="The customer will be told the job is complete. You can't undo this."
        confirmText={words("complete")}
        cancelText="Not yet"
        onConfirm={() => {
          setConfirming(false);
          advance.mutate({ action: "complete", done: "Job done" });
        }}
      />
    </section>
  );
}
