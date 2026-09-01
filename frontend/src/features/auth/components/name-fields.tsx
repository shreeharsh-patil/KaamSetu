"use client";

import { useId } from "react";
import { Input } from "@/components/ui/input";

interface NameFieldsProps {
  firstName: string;
  lastName: string;
  onFirstName: (value: string) => void;
  onLastName: (value: string) => void;
  firstError?: string;
  lastError?: string;
  disabled?: boolean;
  autoFocus?: boolean;
}

export function NameFields(props: NameFieldsProps) {
  const id = useId();
  const fields = [
    { key: "first", label: "First name", auto: "given-name", value: props.firstName, set: props.onFirstName, error: props.firstError },
    { key: "last", label: "Last name", auto: "family-name", value: props.lastName, set: props.onLastName, error: props.lastError },
  ];
  return (
    <div className="grid grid-cols-2 gap-3">
      {fields.map((f, i) => (
        <div key={f.key}>
          <label htmlFor={`${id}-${f.key}`} className="mb-1.5 block font-semibold">
            {f.label}
          </label>
          <Input
            id={`${id}-${f.key}`}
            autoComplete={f.auto}
            value={f.value}
            onChange={(e) => f.set(e.target.value)}
            disabled={props.disabled}
            autoFocus={props.autoFocus && i === 0}
            error={f.error}
          />
        </div>
      ))}
    </div>
  );
}
