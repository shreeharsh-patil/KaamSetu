import { ToolArt } from "@/components/three/tool-art";
import type { PublicWorkerProfile } from "@/features/reviews/types";
import { cn } from "@/lib/utils";
import { AVAILABILITY } from "../format";
import { WorkerFace } from "../worker-face";
import { Verified } from "@/components/icons";

export function ProfileHero({ worker }: { worker: PublicWorkerProfile }) {
  const trade = worker.category?.name ?? "Tradesperson";
  const state = worker.availability ? AVAILABILITY[worker.availability] : null;
  const years = Math.max(0, ...worker.skills.map((s) => s.years));

  const facts = [
    worker.rating.count > 0
      ? { value: `${worker.rating.average.toFixed(1)} ★`, caption: worker.rating.count === 1 ? "1 review" : `${worker.rating.count} reviews` }
      : { value: "New", caption: "no reviews yet" },
    { value: worker.completedJobs.toLocaleString("en-IN"), caption: "jobs done here" },
    ...(years > 0 ? [{ value: String(years), caption: years === 1 ? "year of work" : "years of work" }] : []),
  ];

  return (
    <div className="overflow-hidden rounded-3xl bg-enamel text-white">
      <div className="relative p-5 sm:p-8">
        <ToolArt
          trade={worker.category?.slug}
          priority
          sizes="(min-width: 640px) 256px, 128px"
          className="absolute -right-3 -top-1 h-32 w-32 sm:right-4 sm:top-4 sm:h-56 sm:w-56"
        />
        <WorkerFace
          name={worker.name}
          photoUrl={worker.photoUrl}
          className="h-20 w-20 border-4 border-white text-2xl sm:h-24 sm:w-24"
        />
        <h1 className="font-display relative mt-8 break-words text-[2.5rem] sm:mt-8 sm:max-w-[70%] sm:text-6xl">
          {worker.name}
        </h1>
        <p className="mt-2 text-lg font-semibold">
          {trade}
          {worker.city ? ` in ${worker.city}` : ""}
        </p>
        <ul className="mt-4 flex flex-wrap gap-2 text-sm font-semibold">
          {state && (
            <li className="flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-ink">
              <span aria-hidden className={cn("h-2.5 w-2.5 rounded-full", state.dot)} />
              {state.label}
            </li>
          )}
          {worker.isVerified && (
            <li className="flex items-center gap-1.5 rounded-full bg-marigold px-3.5 py-1.5 text-ink">
              <Verified weight="fill" />
              Verified by KaamSetu
            </li>
          )}
        </ul>
      </div>
      <dl
        className="grid divide-x divide-white/20 border-t border-white/20 bg-enamel-deep"
        style={{ gridTemplateColumns: `repeat(${facts.length}, minmax(0, 1fr))` }}
      >
        {facts.map((fact) => (
          <div key={fact.caption} className="flex min-w-0 flex-col px-4 py-4 sm:px-8">
            <dt className="order-2 text-[13px] text-white/75">{fact.caption}</dt>
            <dd className="font-display order-1 text-3xl tabular-nums text-marigold sm:text-4xl">{fact.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
