"use client";

import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import type { JobCreationFormState, JobTimingOption } from "@/features/jobs/types";
import { cn } from "@/lib/utils";
import { Choice } from "../choice";
import { Question } from "./question";
import { isTimeValid } from "./rules";

const OPTIONS: { id: JobTimingOption; title: string; note: string }[] = [
  { id: "ASAP", title: "As soon as possible", note: "We start asking people right away." },
  { id: "TODAY", title: "Later today", note: "This evening, or two hours from now if it is already late." },
  { id: "TOMORROW", title: "Tomorrow morning", note: "Around 9 am." },
  { id: "SCHEDULED", title: "Pick a day", note: "Choose the date and the part of the day." },
];

const SLOTS = [
  { time: "09:00", label: "Morning, 9 am" },
  { time: "14:00", label: "Afternoon, 2 pm" },
  { time: "17:00", label: "Evening, 5 pm" },
];

const pad = (n: number) => String(n).padStart(2, "0");
const today = () => {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

export function StepTime({
  form,
  patch,
}: {
  form: JobCreationFormState;
  patch: (changes: Partial<JobCreationFormState>) => void;
}) {
  // scheduledAt is local "YYYY-MM-DDTHH:mm".
  const [date = "", time = "09:00"] = (form.scheduledAt ?? "").split("T");
  const schedule = (d: string, t: string) => patch({ scheduledAt: d ? `${d}T${t.slice(0, 5)}` : "" });
  const soon = form.timingOption === "ASAP" || form.timingOption === "TODAY";

  const pick = (timingOption: JobTimingOption) => {
    const urgency = timingOption === "ASAP" || timingOption === "TODAY" ? "TODAY" : "FLEXIBLE";
    patch({ timingOption, urgency: form.urgency === "EMERGENCY" && urgency === "TODAY" ? "EMERGENCY" : urgency });
  };

  return (
    <Question title="When should they come?">
      <div role="radiogroup" aria-label="Time" className="space-y-2">
        {OPTIONS.map((option) => (
          <Choice
            key={option.id}
            selected={form.timingOption === option.id}
            onSelect={() => pick(option.id)}
            title={option.title}
            note={option.note}
          />
        ))}
      </div>

      {form.timingOption === "SCHEDULED" && (
        <div className="mt-4 space-y-3">
          <div>
            <label htmlFor="date" className="mb-1.5 block font-semibold">
              Date
            </label>
            <Input id="date" type="date" min={today()} value={date.slice(0, 10)} onChange={(e) => schedule(e.target.value, time)} />
          </div>
          <div role="radiogroup" aria-label="Part of the day" className="flex flex-wrap gap-2">
            {SLOTS.map((slot) => (
              <button
                key={slot.time}
                type="button"
                role="radio"
                aria-checked={time === slot.time}
                onClick={() => schedule(date || today(), slot.time)}
                className={cn(
                  "min-h-touch rounded-full border-2 px-4 text-sm font-semibold",
                  time === slot.time ? "border-primary bg-primary text-primary-foreground" : "border-foreground/15"
                )}
              >
                {slot.label}
              </button>
            ))}
          </div>
          {form.scheduledAt && !isTimeValid(form) && (
            <p role="alert" className="font-medium text-destructive">
              That time has passed. Pick a later one.
            </p>
          )}
        </div>
      )}

      {soon && (
        <div className="mt-5 rounded-2xl border-2 border-border p-4">
          <Switch
            id="emergency"
            label="This is an emergency"
            description="Water everywhere, sparks, or you are locked out."
            checked={form.urgency === "EMERGENCY"}
            onCheckedChange={(on) => patch({ urgency: on ? "EMERGENCY" : "TODAY" })}
          />
        </div>
      )}
    </Question>
  );
}
