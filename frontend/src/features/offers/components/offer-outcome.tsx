"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ToolArt, type Trade } from "@/components/three/tool-art";
import { Button } from "@/components/ui/button";

/** An offer that can no longer be answered: why, and where to go now. */
export function OfferOutcome({ trade, title, detail, jobId }: { trade: Trade; title: string; detail: string; jobId?: string }) {
  return (
    <motion.div role="status" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="mx-auto flex max-w-xl flex-col items-center rounded-3xl bg-card p-7 text-center">
      <ToolArt trade={trade} className="h-36 w-36 opacity-60 grayscale" sizes="144px" />
      <h1 className="mt-4 font-display text-4xl">{title}</h1>
      <p className="mt-2 text-lg text-muted-foreground">{detail}</p>
      <div className="mt-6 flex w-full flex-col gap-2">
        {jobId && (
          <Button asChild size="lg">
            <Link href={`/worker/jobs/${jobId}`}>Open the job</Link>
          </Button>
        )}
        <Button asChild size="lg" variant={jobId ? "outline" : "default"}>
          <Link href="/worker/offers">See other offers</Link>
        </Button>
      </div>
    </motion.div>
  );
}
