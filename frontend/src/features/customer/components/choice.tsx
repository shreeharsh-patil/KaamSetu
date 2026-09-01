"use client";

import type { ReactNode } from "react";
import { Check } from "@/components/icons";
import { cn } from "@/lib/utils";

/** One big radio-style choice. Put a group of them inside an element with role="radiogroup". */
export function Choice({
  selected,
  onSelect,
  title,
  note,
  aside,
}: {
  selected: boolean;
  onSelect: () => void;
  title: ReactNode;
  note?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={cn(
        "flex w-full items-center gap-4 rounded-2xl border-2 p-4 text-left transition-colors",
        selected ? "border-primary bg-card" : "border-transparent bg-card hover:border-foreground/25"
      )}
    >
      <span
        aria-hidden
        className={cn(
          "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2",
          selected ? "border-primary bg-primary text-primary-foreground" : "border-foreground/30"
        )}
      >
        {selected && <Check className="h-4 w-4" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-lg font-bold leading-snug">{title}</span>
        {note && <span className="mt-0.5 block text-sm text-muted-foreground">{note}</span>}
      </span>
      {aside}
    </button>
  );
}
