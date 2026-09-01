import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Panel, type PanelTone } from "@/components/ui/panel";
import { Swap } from "@/components/motion";
import { ToolArt } from "@/components/three/tool-art";
import type { Job, JobStatus } from "../../types";
import { isMatching, jobStory } from "../../words";

const TONES: Partial<Record<JobStatus, PanelTone>> = {
  COMPLETED: "marigold",
  CANCELLED: "sky",
  EXPIRED: "sky",
  DISPUTED: "rani",
};

export function JobHero({ job }: { job: Job }) {
  const story = jobStory(job);
  return (
    <Panel tone={TONES[job.status] ?? "enamel"}>
      <div className="flow-root">
        <ToolArt trade={job.categorySlug || job.category} priority className="float-right ml-2 h-24 w-24 sm:h-36 sm:w-36" sizes="144px" />
        <div aria-live="polite">
          <Swap id={job.status}>
            <h1 className="font-display text-4xl sm:text-5xl">{story.headline}</h1>
            <p className="mt-3 text-lg font-semibold">{job.title}</p>
            <p className="mt-1 max-w-[46ch] opacity-85">{story.next}</p>
          </Swap>
        </div>
      </div>
      {isMatching(job.status) && (
        <Button asChild variant="accent" className="mt-5 w-full sm:w-auto">
          <Link href={`/customer/jobs/${job.id}/matching`}>Watch the search</Link>
        </Button>
      )}
    </Panel>
  );
}
