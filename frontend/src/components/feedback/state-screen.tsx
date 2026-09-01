import type { ReactNode } from "react";
import { ToolArt, type Trade } from "@/components/three/tool-art";
import { cn } from "@/lib/utils";

/**
 * The one layout for "you cannot carry on from here": a tool, a plain sentence
 * and a way forward. `compact` is for states that sit inside another page.
 */
export function StateScreen({
  trade,
  title,
  children,
  actions,
  compact,
  alert,
  headingLevel: Heading = compact ? "h2" : "h1",
}: {
  trade: Trade;
  title: string;
  children?: ReactNode;
  actions?: ReactNode;
  compact?: boolean;
  alert?: boolean;
  headingLevel?: "h1" | "h2";
}) {
  return (
    <div
      role={alert ? "alert" : undefined}
      className={cn(
        "mx-auto flex w-full flex-col items-start",
        compact
          ? "gap-4 rounded-2xl bg-card p-6 text-card-foreground sm:flex-row sm:items-center sm:p-8"
          : "max-w-3xl gap-6 px-5 py-10 sm:flex-row sm:items-center sm:gap-10 sm:py-20"
      )}
    >
      <ToolArt
        trade={trade}
        priority={!compact}
        sizes={compact ? "96px" : "240px"}
        className={compact ? "h-20 w-20 shrink-0 sm:h-24 sm:w-24" : "h-36 w-36 shrink-0 sm:h-60 sm:w-60"}
      />
      <div className="min-w-0">
        <Heading className={compact ? "text-xl font-bold" : "font-display text-3xl sm:text-5xl"}>{title}</Heading>
        {children && (
          <div className={cn("max-w-[46ch] text-muted-foreground", compact ? "mt-1" : "mt-3 text-lg")}>{children}</div>
        )}
        {actions && <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">{actions}</div>}
      </div>
    </div>
  );
}

export const textLinkClass =
  "inline-flex min-h-touch items-center font-semibold underline decoration-accent decoration-2 underline-offset-4";
