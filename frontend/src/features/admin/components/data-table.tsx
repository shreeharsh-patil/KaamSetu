"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface Column<T> {
  header: string;
  cell: (row: T) => ReactNode;
  /** Width and breakpoint classes, applied to the header and the cells. */
  className?: string;
}

interface DataTableProps<T> {
  label: string;
  rows: T[];
  columns: Column<T>[];
  rowKey: (row: T) => string;
  /** What a phone shows for a row. */
  stacked: (row: T) => { title: ReactNode; meta: ReactNode; aside?: ReactNode };
  onOpen: (row: T) => void;
}

/**
 * A working table: sticky header, one tab stop, arrow keys (or j and k) to move,
 * Enter to open. On phones the same rows stack.
 */
export function DataTable<T>({ label, rows, columns, rowKey, stacked, onOpen }: DataTableProps<T>) {
  const body = useRef<HTMLTableSectionElement>(null);
  const [active, setActive] = useState(0);
  const current = Math.min(active, rows.length - 1);

  const onKeyDown = (e: KeyboardEvent<HTMLTableRowElement>, index: number, row: T) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onOpen(row);
      return;
    }
    const next = {
      ArrowDown: index + 1,
      j: index + 1,
      ArrowUp: index - 1,
      k: index - 1,
      Home: 0,
      End: rows.length - 1,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const target = Math.max(0, Math.min(rows.length - 1, next));
    (body.current?.children[target] as HTMLElement | undefined)?.focus();
  };

  return (
    <>
      <div className="hidden rounded-2xl bg-card md:block">
        <table aria-label={label} className="w-full table-fixed border-separate border-spacing-0 text-left text-sm">
          <thead>
            <tr>
              {columns.map((c) => (
                <th
                  key={c.header}
                  scope="col"
                  className={cn(
                    "sticky top-[76px] z-10 border-b-2 border-foreground/15 bg-card px-3 py-3 font-bold first:rounded-tl-2xl first:pl-5 last:rounded-tr-2xl last:pr-5",
                    c.className
                  )}
                >
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody ref={body}>
            {rows.map((row, index) => (
              <tr
                key={rowKey(row)}
                tabIndex={index === current ? 0 : -1}
                onFocus={() => setActive(index)}
                onClick={() => onOpen(row)}
                onKeyDown={(e) => onKeyDown(e, index, row)}
                className="cursor-pointer scroll-mt-32 outline-none hover:bg-muted focus-visible:bg-muted focus-visible:ring-0 focus-visible:ring-offset-0 [&:focus-visible>td:first-child]:shadow-[inset_4px_0_0_hsl(var(--ring))]"
              >
                {columns.map((c) => (
                  <td
                    key={c.header}
                    className={cn("truncate border-b border-border px-3 py-3 align-middle first:pl-5 last:pr-5", c.className)}
                  >
                    {c.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul aria-label={label} className="divide-y divide-border rounded-2xl bg-card md:hidden">
        {rows.map((row) => {
          const s = stacked(row);
          return (
            <li key={rowKey(row)}>
              <button type="button" onClick={() => onOpen(row)} className="flex w-full items-start gap-3 px-4 py-3.5 text-left">
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{s.title}</span>
                  <span className="mt-0.5 block text-sm text-muted-foreground">{s.meta}</span>
                </span>
                {s.aside && <span className="shrink-0">{s.aside}</span>}
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}
