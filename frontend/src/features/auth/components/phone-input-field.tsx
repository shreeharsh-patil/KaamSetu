"use client";

import { useId, type ChangeEvent } from "react";
import { cn } from "@/lib/utils";
import { normalizeIndianPhone } from "@/features/auth/phone";

interface PhoneInputFieldProps {
  value: string; // 10 raw digits
  onChange: (value: string) => void;
  error?: string | null;
  disabled?: boolean;
  autoFocus?: boolean;
  label?: string;
  helperText?: string;
}

export function formatPhoneDisplay(digits: string): string {
  const clean = digits.replace(/\D/g, "").slice(0, 10);
  if (clean.length <= 5) return clean;
  return `${clean.slice(0, 5)} ${clean.slice(5)}`;
}

export function PhoneInputField({
  value,
  onChange,
  error,
  disabled = false,
  autoFocus = false,
  label = "Mobile number",
  helperText = "We send a 6-digit code by SMS.",
}: PhoneInputFieldProps) {
  const inputId = useId();
  const noteId = `${inputId}-note`;

  return (
    <div className="w-full">
      <label htmlFor={inputId} className="mb-1.5 block font-semibold">
        {label}
      </label>
      <div
        className={cn(
          "flex h-16 w-full items-center rounded-xl border-2 bg-card transition-colors focus-within:border-primary",
          error ? "border-destructive" : "border-input",
          disabled && "opacity-60"
        )}
      >
        <span aria-hidden="true" className="select-none pl-4 pr-3 text-2xl font-semibold text-muted-foreground">
          +91
        </span>
        <input
          id={inputId}
          type="tel"
          inputMode="tel"
          maxLength={16}
          placeholder="98765 43210"
          value={formatPhoneDisplay(value)}
          onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(normalizeIndianPhone(e.target.value))}
          autoFocus={autoFocus}
          disabled={disabled}
          autoComplete="tel-national"
          aria-invalid={Boolean(error)}
          aria-describedby={noteId}
          className="h-full min-w-0 flex-1 rounded-r-xl border-0 bg-transparent pr-4 text-2xl font-bold tabular-nums tracking-wide outline-none placeholder:font-medium placeholder:text-muted-foreground/45 focus-visible:ring-0 focus-visible:ring-offset-0"
        />
      </div>
      <p
        id={noteId}
        role={error ? "alert" : undefined}
        className={cn("mt-1.5 text-sm", error ? "font-semibold text-destructive" : "text-muted-foreground")}
      >
        {error || helperText}
      </p>
    </div>
  );
}
