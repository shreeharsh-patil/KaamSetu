"use client";

import { cn } from "@/lib/utils";

export const ADDRESS_LABELS = ["Home", "Work", "Family", "Other"];

export function LabelPicker({ value, onChange }: { value: string; onChange: (label: string) => void }) {
  return (
    <div role="radiogroup" aria-label="Name this address" className="flex flex-wrap gap-2">
      {ADDRESS_LABELS.map((label) => (
        <button
          key={label}
          type="button"
          role="radio"
          aria-checked={value === label}
          onClick={() => onChange(label)}
          className={cn(
            "min-h-touch rounded-full border-2 px-5 text-sm font-semibold",
            value === label ? "border-primary bg-primary text-primary-foreground" : "border-foreground/15"
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
