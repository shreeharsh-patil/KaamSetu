import type { ReactNode } from "react";
import { ChevronDown } from "@/components/icons";
import { cn } from "@/lib/utils";
import type { Filters } from "./use-directory-filters";

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "h-11 shrink-0 rounded-full border-2 px-4 text-sm font-semibold transition-colors",
        active
          ? "border-ink bg-ink text-white dark:border-marigold dark:bg-marigold dark:text-ink"
          : "border-foreground/15 hover:border-foreground/40"
      )}
    >
      {children}
    </button>
  );
}

function PillSelect({
  label,
  value,
  onChange,
  active,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  active?: boolean;
  children: ReactNode;
}) {
  return (
    <label className="relative shrink-0">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          "h-11 appearance-none rounded-full border-2 bg-background pl-4 pr-9 text-sm font-semibold",
          active ? "border-foreground" : "border-foreground/15"
        )}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm" />
    </label>
  );
}

export function FilterBar({
  filters,
  isCustomer,
  onChange,
  onSortNearest,
}: {
  filters: Filters;
  isCustomer: boolean;
  onChange: (patch: Partial<Record<keyof Filters, string | number | boolean>>) => void;
  onSortNearest: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 py-1">
      <Chip active={filters.free} onClick={() => onChange({ free: !filters.free })}>
        Free now
      </Chip>
      <Chip active={filters.verified} onClick={() => onChange({ verified: !filters.verified })}>
        Verified
      </Chip>
      {isCustomer && (
        <Chip active={filters.saved} onClick={() => onChange({ saved: !filters.saved })}>
          Saved
        </Chip>
      )}
      <PillSelect
        label="Minimum rating"
        value={String(filters.rating)}
        active={filters.rating > 0}
        onChange={(v) => onChange({ rating: Number(v) })}
      >
        <option value="0">Any rating</option>
        <option value="3">3 stars and up</option>
        <option value="4">4 stars and up</option>
        <option value="4.5">4.5 stars and up</option>
      </PillSelect>
      <div className="ml-auto">
        <PillSelect
          label="Sort by"
          value={filters.sort || (filters.near ? "nearest" : "rating")}
          onChange={(v) => (v === "nearest" && !filters.near ? onSortNearest() : onChange({ sort: v }))}
        >
          <option value="nearest">Nearest first</option>
          <option value="rating">Best rated first</option>
          <option value="jobs">Most jobs first</option>
          <option value="rate">Lowest rate first</option>
        </PillSelect>
      </div>
    </div>
  );
}
