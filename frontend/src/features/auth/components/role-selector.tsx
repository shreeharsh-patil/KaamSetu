"use client";

import { useRef, type KeyboardEvent } from "react";
import { Press } from "@/components/motion";
import { ToolArt, type Trade } from "@/components/three/tool-art";
import { cn } from "@/lib/utils";

export type AuthRole = "CUSTOMER" | "WORKER";

interface RoleSelectorProps {
  value: AuthRole;
  onChange: (role: AuthRole) => void;
  disabled?: boolean;
}

const OPTIONS: Array<{ value: AuthRole; title: string; note: string; trade: Trade }> = [
  { value: "CUSTOMER", title: "I need work done", note: "Book someone", trade: "plumbing" },
  { value: "WORKER", title: "I do the work", note: "Get job offers", trade: "general-handyman" },
];

/** Two large choices with radio behaviour: one tab stop, arrow keys switch. */
export function RoleSelector({ value, onChange, disabled }: RoleSelectorProps) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (e: KeyboardEvent) => {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
    e.preventDefault();
    const next = value === "CUSTOMER" ? 1 : 0;
    onChange(OPTIONS[next]!.value);
    refs.current[next]?.focus();
  };

  return (
    <div role="radiogroup" aria-label="What brings you here" className="grid grid-cols-2 gap-3">
      {OPTIONS.map((option, i) => {
        const selected = value === option.value;
        return (
          <Press key={option.value} className="flex">
            <button
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={selected ? 0 : -1}
              disabled={disabled}
              onClick={() => onChange(option.value)}
              onKeyDown={onKeyDown}
              className={cn(
                "flex w-full flex-col items-start rounded-2xl border-2 p-3 text-left transition-colors disabled:opacity-60 sm:p-4",
                selected ? "border-marigold bg-marigold text-ink" : "border-foreground/10 bg-card hover:border-foreground/30"
              )}
            >
              <ToolArt trade={option.trade} sizes="80px" className="h-14 w-14 sm:h-16 sm:w-16" />
              <span className="mt-2 font-bold leading-tight">{option.title}</span>
              <span className={cn("mt-0.5 text-sm", selected ? "text-ink/80" : "text-muted-foreground")}>{option.note}</span>
            </button>
          </Press>
        );
      })}
    </div>
  );
}
