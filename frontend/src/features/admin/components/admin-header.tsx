import type { ReactNode } from "react";

/** Title row for every admin screen. Moving between screens is the sidebar's and the phone bar's job. */
export function AdminHeader({ title, note, children }: { title: string; note?: ReactNode; children?: ReactNode }) {
  return (
    <header className="mb-4">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <h1 className="font-display text-3xl sm:text-4xl">{title}</h1>
          {note && <p className="mt-1.5 max-w-[70ch] text-sm text-muted-foreground">{note}</p>}
        </div>
        {children && <div className="flex flex-wrap gap-2">{children}</div>}
      </div>
    </header>
  );
}
