"use client";

import { ToolArt } from "@/components/three/tool-art";
import type { JobCreationFormState, ServiceCategory } from "@/features/jobs/types";
import { describeAddress, describeTime, isPlaceValid } from "./rules";

/** Desktop only: what has been filled in so far, beside the current question. */
export function BookingSummary({
  form,
  category,
  step,
}: {
  form: JobCreationFormState;
  category?: ServiceCategory;
  step: number;
}) {
  const rows = [
    ["Problem", form.title],
    ["Photos", form.images.length ? `${form.images.length} attached` : ""],
    ["Address", isPlaceValid(form) ? describeAddress(form) : ""],
    ["Time", step >= 5 ? describeTime(form) : ""],
  ].filter(([, value]) => value);

  return (
    <aside aria-label="Your booking so far" className="hidden lg:block">
      <div className="sticky top-24 rounded-3xl bg-sky p-6 text-ink">
        <ToolArt trade={category?.slug} className="mx-auto h-44 w-44" sizes="176px" />
        <p className="mt-3 text-2xl font-bold leading-tight">{category?.name ?? "Pick a service"}</p>
        {rows.length > 0 && (
          <dl className="mt-4 space-y-3 border-t border-ink/20 pt-4 text-sm">
            {rows.map(([label, value]) => (
              <div key={label}>
                <dt className="text-ink/70">{label}</dt>
                <dd className="break-words font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </aside>
  );
}
