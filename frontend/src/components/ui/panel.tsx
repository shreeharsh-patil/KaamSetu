import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

const tones = {
  enamel: "bg-enamel text-white",
  marigold: "bg-marigold text-ink",
  sky: "bg-sky text-ink",
  plain: "bg-card text-card-foreground",
  rani: "bg-rani text-white",
} as const;

export type PanelTone = keyof typeof tones;

/** A full field of paint. One loud one (enamel, marigold, rani) per screen. */
export function Panel({
  tone = "plain",
  className,
  ...props
}: HTMLAttributes<HTMLDivElement> & { tone?: PanelTone }) {
  return (
    <div
      className={cn("relative overflow-hidden rounded-3xl p-5 sm:p-7", tones[tone], className)}
      {...props}
    />
  );
}

/** Title row for app pages. The title states the page; `children` is the one main action. */
export function PageTitle({ title, note, children }: { title: ReactNode; note?: ReactNode; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 sm:mb-8">
      <div className="min-w-0">
        <h1 className="font-display text-4xl sm:text-5xl">{title}</h1>
        {note && <p className="mt-2 max-w-[60ch] text-muted-foreground">{note}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

/** Heading for a block inside a page, with an optional link or control on the right. */
export function SectionHead({ title, children, id }: { title: ReactNode; children?: ReactNode; id?: string }) {
  return (
    <div className="mb-3 flex items-baseline justify-between gap-4">
      <h2 id={id} className="text-2xl font-bold tracking-tight">
        {title}
      </h2>
      {children}
    </div>
  );
}
