"use client";

import { Mic } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { JobCreationFormState, ServiceSkill } from "@/features/jobs/types";
import { cn } from "@/lib/utils";
import { Question } from "./question";
import { DESCRIPTION_LIMIT, deriveTitle } from "./rules";

export function StepProblem({
  form,
  skills,
  patch,
  onVoice,
}: {
  form: JobCreationFormState;
  skills: ServiceSkill[];
  patch: (changes: Partial<JobCreationFormState>) => void;
  onVoice: () => void;
}) {
  const toggle = (id: string) =>
    patch({
      requiredSkills: form.requiredSkills.includes(id)
        ? form.requiredSkills.filter((s) => s !== id)
        : [...form.requiredSkills, id].slice(0, 10),
    });

  const describe = (description: string) => {
    // The title follows the description until the person writes their own.
    const follows = !form.title || form.title === deriveTitle(form.description);
    patch(follows ? { description, title: deriveTitle(description) } : { description });
  };

  return (
    <Question title="What is going wrong?" note="Say what you see or hear. It helps them bring the right tools.">
      <div className="space-y-5">
        <div>
          <label htmlFor="description" className="sr-only">
            Describe the problem
          </label>
          <Textarea
            id="description"
            rows={5}
            maxLength={DESCRIPTION_LIMIT}
            placeholder="The pipe under the kitchen sink drips all day. The cupboard floor is getting wet."
            value={form.description}
            onChange={(e) => describe(e.target.value)}
          />
          <div className="mt-2 flex items-center justify-between gap-3">
            <Button type="button" variant="secondary" size="sm" onClick={onVoice} leftIcon={<Mic className="h-4 w-4" />}>
              Say it instead
            </Button>
            <span className="text-sm tabular-nums text-muted-foreground">
              {form.description.length} of {DESCRIPTION_LIMIT}
            </span>
          </div>
        </div>

        {skills.length > 0 && (
          <fieldset>
            <legend className="mb-2 font-semibold">Does any of these fit? (optional)</legend>
            <div className="flex flex-wrap gap-2">
              {skills.map((skill) => {
                const on = form.requiredSkills.includes(skill.id);
                return (
                  <button
                    key={skill.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(skill.id)}
                    className={cn(
                      "min-h-touch rounded-full border-2 px-4 text-sm font-semibold",
                      on ? "border-primary bg-primary text-primary-foreground" : "border-foreground/15 hover:border-foreground/40"
                    )}
                  >
                    {skill.name}
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}

        <div>
          <label htmlFor="title" className="mb-1.5 block font-semibold">
            Short title
          </label>
          <Input
            id="title"
            maxLength={120}
            placeholder="Kitchen sink is leaking"
            value={form.title}
            onChange={(e) => patch({ title: e.target.value })}
            helperText="This is what the worker sees first. At least 5 letters."
          />
        </div>
      </div>
    </Question>
  );
}
