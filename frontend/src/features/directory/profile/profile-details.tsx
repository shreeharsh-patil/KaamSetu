import { SectionHead } from "@/components/ui/panel";
import type { PublicWorkerProfile } from "@/features/reviews/types";
import { formatINR } from "@/lib/utils";
import { languageList } from "../format";
import { VerifiedMark } from "../worker-face";

export function ProfileDetails({
  worker,
  rateShownBelow,
}: {
  worker: PublicWorkerProfile;
  /** On a phone the pinned bar already carries the rate. */
  rateShownBelow: boolean;
}) {
  const area = [
    worker.city,
    worker.radiusKm ? `travels up to ${worker.radiusKm} km` : null,
  ].filter(Boolean);

  return (
    <>
      {worker.bio && <p className="max-w-[65ch] break-words px-1 text-lg leading-relaxed">{worker.bio}</p>}

      {worker.skills.length > 0 && (
        <section aria-labelledby="skills-heading">
          <SectionHead id="skills-heading" title="What they can do" />
          <ul className="divide-y rounded-3xl bg-card px-5 sm:px-7">
            {worker.skills.map((skill) => (
              <li key={skill.name} className="flex items-baseline justify-between gap-4 py-4">
                <span className="text-lg font-semibold">
                  {skill.name} {skill.verified && <VerifiedMark />}
                </span>
                {skill.years > 0 && (
                  <span className="shrink-0 text-muted-foreground">
                    {skill.years === 1 ? "1 year" : `${skill.years} years`}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <dl className="divide-y rounded-3xl bg-card px-5 empty:hidden sm:px-7">
        {(!rateShownBelow || worker.rateNote) && (
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 py-4 lg:hidden">
            <dt className="text-muted-foreground">Rate</dt>
            <dd className="text-right font-semibold">
              {worker.hourlyRate ? `${formatINR(worker.hourlyRate)} per hour` : "Agreed job by job"}
              {worker.rateNote && (
                <span className="block text-sm font-normal text-muted-foreground">{worker.rateNote}</span>
              )}
            </dd>
          </div>
        )}
        {worker.languages.length > 0 && (
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 py-4">
            <dt className="text-muted-foreground">Speaks</dt>
            <dd className="text-right font-semibold">{languageList(worker.languages)}</dd>
          </div>
        )}
        {area.length > 0 && (
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 py-4">
            <dt className="text-muted-foreground">Works around</dt>
            <dd className="text-right font-semibold">{area.join(", ")}</dd>
          </div>
        )}
      </dl>

      {worker.portfolio.length > 0 && (
        <section aria-labelledby="work-heading">
          <SectionHead id="work-heading" title="Past work" />
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {worker.portfolio.map((item) => (
              <li key={item.id || item.imageUrl}>
                <figure>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    loading="lazy"
                    className="aspect-square w-full rounded-2xl bg-muted object-cover"
                  />
                  <figcaption className="mt-2 text-sm font-semibold">
                    {item.title}
                    {item.description && (
                      <span className="block font-normal text-muted-foreground">{item.description}</span>
                    )}
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
