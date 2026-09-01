import { ToolArt } from "@/components/three/tool-art";
import { Button } from "@/components/ui/button";
import type { JobDraft } from "@/features/customer/draft-storage";
import type { ResolvedVoiceBooking } from "../types";

const TIMING: Record<string, string> = { ASAP: "As soon as possible", TODAY: "Today", TOMORROW: "Tomorrow", SCHEDULED: "At a set time" };
const URGENCY: Record<string, string> = { EMERGENCY: "Emergency", TODAY: "Needed today", FLEXIBLE: "Can wait" };

export interface Understood {
  transcript: string;
  resolved: ResolvedVoiceBooking | null;
  draft: Partial<JobDraft>;
}

/** Shows only what was actually said or returned. No price, no guessed distance, no score. */
export function UnderstoodSummary({ heard, onContinue, onRestart }: { heard: Understood; onContinue: () => void; onRestart: () => void }) {
  const { resolved, draft, transcript } = heard;
  const c = resolved?.classification;
  const category = resolved?.category;
  const address = [draft.addressLine, draft.city, draft.pincode].filter(Boolean).join(", ");

  const rows: Array<[string, string | undefined]> = [
    ["Job", draft.title || c?.title],
    ["Kind of work", resolved?.skills.map((s) => s.name).join(", ")],
    ["When", c?.timingIntent ? TIMING[c.timingIntent] : undefined],
    ["How urgent", c?.urgency ? URGENCY[c.urgency] : undefined],
    ["Place you mentioned", c?.locationText],
    ["Your saved address", address],
  ];

  return (
    <section aria-live="polite" className="w-full rounded-[28px] bg-card p-5 text-card-foreground sm:p-7">
      <div className="flex items-center gap-4">
        <ToolArt trade={category?.slug} sizes="96px" className="h-20 w-20 shrink-0" />
        <div className="min-w-0">
          <h2 className="font-display text-3xl">{category?.name ?? "Pick the service next"}</h2>
          {!category && <p className="text-muted-foreground">We kept your words. Choose the service in the booking form.</p>}
          {resolved?.confidenceState === "LOW_CONFIDENCE" && (
            <p className="font-semibold">Please check this is the right service.</p>
          )}
        </div>
      </div>

      <blockquote className="mt-4 break-words rounded-2xl bg-muted p-4 text-lg">{transcript}</blockquote>

      <dl className="mt-2 divide-y divide-border">
        {rows
          .filter(([, value]) => value)
          .map(([label, value]) => (
            <div key={label} className="flex items-baseline justify-between gap-4 py-2.5">
              <dt className="shrink-0 text-sm text-muted-foreground">{label}</dt>
              <dd className="min-w-0 break-words text-right font-semibold">{value}</dd>
            </div>
          ))}
      </dl>

      <div className="mt-4 flex flex-wrap gap-2">
        <Button size="lg" className="flex-1" onClick={onContinue}>
          Continue to booking
        </Button>
        <Button size="lg" variant="outline" onClick={onRestart}>
          Start over
        </Button>
      </div>
    </section>
  );
}
