"use client";

import { useId } from "react";
import { Input } from "@/components/ui/input";

interface EmailInputFieldProps {
  value: string;
  onChange: (value: string) => void;
  error?: string | null;
  disabled?: boolean;
  autoFocus?: boolean;
  label?: string;
  helperText?: string;
}

export function EmailInputField({
  value,
  onChange,
  error,
  disabled = false,
  autoFocus = false,
  label = "Email address",
  helperText = "The code goes to the mobile number on your account.",
}: EmailInputFieldProps) {
  const inputId = useId();

  return (
    <div className="w-full">
      <label htmlFor={inputId} className="mb-1.5 block font-semibold">
        {label}
      </label>
      <Input
        id={inputId}
        type="email"
        inputMode="email"
        autoComplete="email"
        placeholder="name@example.com"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoFocus={autoFocus}
        disabled={disabled}
        error={error ?? undefined}
        helperText={helperText}
      />
    </div>
  );
}
