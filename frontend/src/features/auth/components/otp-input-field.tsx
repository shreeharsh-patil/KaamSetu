"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface OtpInputFieldProps {
  value: string[]; // array of 6 strings
  onChange: (digits: string[]) => void;
  onComplete?: (code: string) => void;
  disabled?: boolean;
  error?: boolean;
  length?: number;
}

/**
 * One real input drawn as separate boxes. A single field is what lets the phone
 * fill the whole code from the SMS, and what makes paste work.
 */
export function OtpInputField({
  value,
  onChange,
  onComplete,
  disabled = false,
  error = false,
  length = 6,
}: OtpInputFieldProps) {
  const [focused, setFocused] = useState(false);
  const code = value.join("");
  const input = useRef<HTMLInputElement>(null);

  // After a wrong code, select it all so the next digits replace it.
  useEffect(() => {
    if (!error || disabled) return;
    input.current?.focus();
    input.current?.select();
  }, [error, disabled]);

  const update = (raw: string) => {
    const digits = raw.replace(/\D/g, "").slice(0, length);
    if (digits === code) return;
    onChange(Array.from({ length }, (_, i) => digits[i] ?? ""));
    if (digits.length === length) onComplete?.(digits);
  };

  return (
    <div className="relative">
      <div aria-hidden="true" className="grid gap-2" style={{ gridTemplateColumns: `repeat(${length}, minmax(0, 1fr))` }}>
        {Array.from({ length }, (_, i) => {
          const active = focused && i === Math.min(code.length, length - 1);
          return (
            <span
              key={i}
              className={cn(
                "flex h-16 items-center justify-center rounded-xl border-2 bg-card font-display text-3xl tabular-nums transition-colors",
                error ? "border-destructive text-destructive" : active ? "border-primary" : "border-input",
                disabled && "opacity-50"
              )}
            >
              {code[i] ?? (active && <span className="h-7 w-0.5 animate-pulse bg-foreground motion-reduce:animate-none" />)}
            </span>
          );
        })}
      </div>
      <input
        ref={input}
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]*"
        aria-label={`${length}-digit code`}
        aria-invalid={error}
        value={code}
        onChange={(e) => update(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        disabled={disabled}
        autoFocus
        className="absolute inset-0 h-full w-full cursor-text border-0 bg-transparent text-base text-transparent caret-transparent opacity-0"
      />
    </div>
  );
}
