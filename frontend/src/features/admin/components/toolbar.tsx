"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Search, X } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { downloadCsv, type CsvColumn } from "../csv";

/** Search box. Pressing "/" anywhere on the page jumps to it. */
export function SearchBox({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  label: string;
}) {
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.key !== "/" || /INPUT|TEXTAREA|SELECT/.test(el.tagName) || el.isContentEditable) return;
      e.preventDefault();
      ref.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="relative w-full sm:max-w-sm">
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <input
        ref={ref}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={label}
        placeholder={label}
        className="h-11 w-full rounded-full border-2 border-input bg-card pl-10 pr-10 text-base placeholder:text-muted-foreground focus:border-primary focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => {
            onChange("");
            ref.current?.focus();
          }}
          aria-label="Clear search"
          className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

export interface ChipOption {
  value: string;
  label: string;
}

/** One-of-many filter. Scrolls sideways on narrow screens. */
export function Chips({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: ChipOption[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div role="group" aria-label={label} className="-mx-4 max-w-[100vw] overflow-x-auto px-4 scrollbar-hide sm:mx-0 sm:px-0">
      <div className="flex w-max gap-1.5">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={value === o.value}
            onClick={() => onChange(o.value)}
            className={cn(
              "h-9 rounded-full border-2 px-3.5 text-sm font-semibold transition-colors",
              value === o.value
                ? "border-primary bg-primary text-primary-foreground"
                : "border-foreground/10 hover:border-foreground/35"
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function ExportButton<T>({ name, rows, columns }: { name: string; rows: T[]; columns: CsvColumn<T>[] }) {
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="h-10"
      disabled={rows.length === 0}
      onClick={() => downloadCsv(name, rows, columns)}
    >
      Download CSV
    </Button>
  );
}

/** The filter block above a table, with a live count of what is showing. */
export function Toolbar({ children, count }: { children: ReactNode; count: string }) {
  return (
    <div className="mb-3 space-y-2.5">
      {children}
      <p aria-live="polite" className="text-sm tabular-nums text-muted-foreground">
        {count}
      </p>
    </div>
  );
}
