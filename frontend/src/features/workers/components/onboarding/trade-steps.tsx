"use client";

import { useQuery } from "@tanstack/react-query";
import { Minus, Plus } from "@/components/icons";
import { ToolArt } from "@/components/three/tool-art";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { SUPPORTED_LOCALES } from "@/lib/i18n/types";
import { workersApi } from "../../api";
import type { SkillLevel } from "../../types";
import { Problem } from "../states";
import { useCategories } from "../use-trade";
import { Choice, Question } from "./parts";
import type { StepProps } from "./step-props";

const loading = (
  <div className="grid grid-cols-2 gap-3">
    {[1, 2, 3, 4].map((i) => (
      <Skeleton key={i} className="h-24 rounded-2xl" />
    ))}
  </div>
);

export function TradeStep({ draft, update, next }: StepProps) {
  const categories = useCategories();
  return (
    <Question title="What is your trade?">
      {categories.isLoading ? (
        loading
      ) : categories.error ? (
        <Problem title="Could not load the trades" onRetry={() => categories.refetch()} />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {categories.data?.map((category) => {
            const selected = draft.primaryCategoryId === category.id;
            return (
              <button
                key={category.id}
                type="button"
                aria-pressed={selected}
                onClick={() => {
                  update(selected ? {} : { primaryCategoryId: category.id, skillIds: [] });
                  next();
                }}
                className={cn(
                  "flex flex-col items-center gap-2 rounded-2xl border-4 bg-card p-3 text-center text-lg font-bold leading-tight active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  selected ? "border-marigold" : "border-transparent"
                )}
              >
                <ToolArt trade={category.slug} className="h-24 w-24" sizes="96px" />
                {category.name}
              </button>
            );
          })}
        </div>
      )}
    </Question>
  );
}

export function SkillsStep({ draft, update }: StepProps) {
  const skills = useQuery({
    queryKey: ["service-skills", draft.primaryCategoryId],
    queryFn: () => workersApi.skills(draft.primaryCategoryId),
    enabled: Boolean(draft.primaryCategoryId),
  });
  const toggle = (id: string) =>
    update({ skillIds: draft.skillIds.includes(id) ? draft.skillIds.filter((s) => s !== id) : [...draft.skillIds, id] });

  return (
    <Question title="Which work do you do?" hint="Pick all that apply.">
      {skills.isLoading ? (
        loading
      ) : skills.error ? (
        <Problem title="Could not load the list" onRetry={() => skills.refetch()} />
      ) : (
        <div className="grid gap-2 sm:grid-cols-2">
          {skills.data?.map((skill) => (
            <Choice key={skill.id} selected={draft.skillIds.includes(skill.id)} onClick={() => toggle(skill.id)}>
              {skill.name}
            </Choice>
          ))}
        </div>
      )}
    </Question>
  );
}

export function ExperienceStep({ draft, update }: StepProps) {
  const set = (years: number) => update({ experienceYears: Math.min(50, Math.max(0, years)), saved: undefined });
  return (
    <Question title="How many years have you done this?">
      <div className="flex items-center justify-between gap-4">
        <Button type="button" variant="secondary" className="h-20 w-20 p-0" aria-label="One year less" disabled={draft.experienceYears <= 0} onClick={() => set(draft.experienceYears - 1)}>
          <Minus className="h-8 w-8" />
        </Button>
        <output aria-live="polite" className="text-center">
          <span className="block font-display text-8xl tabular-nums">{draft.experienceYears}</span>
          <span className="text-lg font-semibold">{draft.experienceYears === 1 ? "year" : "years"}</span>
        </output>
        <Button type="button" variant="secondary" className="h-20 w-20 p-0" aria-label="One year more" disabled={draft.experienceYears >= 50} onClick={() => set(draft.experienceYears + 1)}>
          <Plus className="h-8 w-8" />
        </Button>
      </div>
    </Question>
  );
}

const LEVELS: Array<{ id: SkillLevel; label: string; detail: string }> = [
  { id: "BEGINNER", label: "Still learning", detail: "Small jobs, simple repairs" },
  { id: "INTERMEDIATE", label: "Good at it", detail: "Most jobs on your own" },
  { id: "EXPERT", label: "Expert", detail: "The difficult ones too" },
];

export function LevelStep({ draft, update, next }: StepProps) {
  return (
    <Question title="How good are you at it?">
      <div className="space-y-2">
        {LEVELS.map((level) => (
          <Choice
            key={level.id}
            selected={draft.skillLevel === level.id}
            detail={level.detail}
            onClick={() => {
              if (draft.skillLevel !== level.id) update({ skillLevel: level.id, saved: undefined });
              next();
            }}
          >
            {level.label}
          </Choice>
        ))}
      </div>
    </Question>
  );
}

export function LanguagesStep({ draft, update }: StepProps) {
  const toggle = (code: string) =>
    update({ languages: draft.languages.includes(code) ? draft.languages.filter((l) => l !== code) : [...draft.languages, code] });
  return (
    <Question title="Which languages do you speak?">
      <div className="grid grid-cols-2 gap-2">
        {SUPPORTED_LOCALES.map((locale) => (
          <Choice key={locale.code} selected={draft.languages.includes(locale.code)} onClick={() => toggle(locale.code)}>
            {locale.nativeName}
          </Choice>
        ))}
      </div>
    </Question>
  );
}
