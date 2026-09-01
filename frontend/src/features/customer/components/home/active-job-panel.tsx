"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { MessageSquare, Phone } from "@/components/icons";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { softSpring } from "@/components/motion";
import { ToolArt } from "@/components/three/tool-art";
import { LIVE_STATUSES, isMatching, jobHref, jobStory } from "@/features/jobs/words";
import type { Job, JobStatus } from "@/features/jobs/types";
import { cn } from "@/lib/utils";

const ORDER: JobStatus[] = ["DISPUTED", "IN_PROGRESS", "ARRIVED", "EN_ROUTE", "ACCEPTED", "OFFERED", "MATCHING", "OPEN"];

/** The job that needs the customer's attention most comes first. */
export const byUrgency = (a: Job, b: Job) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status);

export function ActiveJobPanel({ job }: { job: Job }) {
  const story = jobStory(job);
  const disputed = job.status === "DISPUTED";
  const stage = LIVE_STATUSES.indexOf(job.status);
  // While matching, nobody has the job yet, whatever the record says.
  const worker = isMatching(job.status) ? undefined : job.worker;
  const secondary = "border-white/40 text-white hover:border-white";

  return (
    <Panel tone={disputed ? "rani" : "enamel"} className="flex flex-col">
      <div className="flow-root">
        <ToolArt trade={job.categorySlug || job.category} priority className="float-right ml-2 h-24 w-24 sm:h-44 sm:w-44" sizes="176px" />
        <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl">{story.headline}</h1>
        <p className="mt-3 text-lg font-semibold">{job.title}</p>
        <p className="mt-1 max-w-[44ch] text-white/80">{story.next}</p>
      </div>

      {stage >= 0 && (
        <div className="mt-6">
          <div aria-hidden className="grid grid-cols-4 gap-1.5">
            {LIVE_STATUSES.map((status, i) => (
              <span key={status} className="h-2.5 overflow-hidden rounded-full bg-white/20">
                {i <= stage && (
                  <motion.span
                    className="block h-full w-full origin-left rounded-full bg-marigold"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ ...softSpring, delay: i * 0.1 }}
                  />
                )}
              </span>
            ))}
          </div>
          <p className="sr-only">
            Stage {stage + 1} of {LIVE_STATUSES.length}
          </p>
          <div aria-hidden className="mt-2 grid grid-cols-4 gap-1.5 text-xs sm:text-sm">
            {["Booked", "On the way", "Arrived", "Working"].map((name, i) => (
              <span key={name} className={i === stage ? "font-bold text-marigold" : "text-white/70"}>
                {name}
              </span>
            ))}
          </div>
        </div>
      )}

      {worker && (
        <div className="mt-6 flex items-center gap-3">
          <Avatar className="h-12 w-12">
            <AvatarImage src={worker.avatarUrl} alt="" />
            <AvatarFallback className="bg-marigold text-ink">{worker.name.slice(0, 1).toUpperCase()}</AvatarFallback>
          </Avatar>
          <p className="min-w-0">
            <span className="block truncate font-bold">{worker.name}</span>
            <span className="block text-sm text-white/75">
              {worker.totalReviews > 0
                ? `Rated ${worker.rating.toFixed(1)} out of 5, ${worker.totalReviews} ${worker.totalReviews === 1 ? "review" : "reviews"}`
                : "No reviews yet"}
            </span>
          </p>
        </div>
      )}

      <div className="mt-6 flex flex-wrap gap-2">
        <Button asChild variant="accent" size="lg" className="w-full sm:w-auto">
          <Link href={jobHref(job)}>{isMatching(job.status) ? "Watch the search" : "Open this job"}</Link>
        </Button>
        {worker && (
          <Button asChild variant="outline" className={cn("flex-1 sm:h-14 sm:flex-none", secondary)}>
            <Link href={`/messages/${job.id}`}>
              <MessageSquare className="h-5 w-5" />
              Message
            </Link>
          </Button>
        )}
        {worker?.phone && (
          <Button asChild variant="outline" className={cn("flex-1 sm:h-14 sm:flex-none", secondary)}>
            <a href={`tel:${worker.phone}`}>
              <Phone className="h-5 w-5" />
              Call
            </a>
          </Button>
        )}
      </div>
    </Panel>
  );
}
