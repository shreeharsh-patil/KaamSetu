"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Check } from "@/components/icons";
import { cn } from "@/lib/utils";

/** The one question on a screen. Takes focus so screen readers announce it. */
export function Question({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);
  return (
    <div>
      <h1 ref={heading} tabIndex={-1} className="font-display text-4xl outline-none focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 sm:text-5xl">
        {title}
      </h1>
      {hint && <p className="mt-2 text-lg text-muted-foreground">{hint}</p>}
      <div className="mt-6">{children}</div>
    </div>
  );
}

/** A large yes-or-no choice, used for single and multiple selection. */
export function Choice({ selected, onClick, children, detail }: { selected: boolean; onClick: () => void; children: ReactNode; detail?: string }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "flex min-h-[64px] w-full items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 text-left active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        selected ? "border-primary bg-primary text-primary-foreground" : "border-transparent bg-card"
      )}
    >
      <span>
        <span className="block text-lg font-bold">{children}</span>
        {detail && <span className="block text-sm">{detail}</span>}
      </span>
      {selected && <Check className="h-6 w-6 shrink-0" />}
    </button>
  );
}
