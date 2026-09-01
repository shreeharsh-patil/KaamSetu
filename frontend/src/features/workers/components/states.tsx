import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, RefreshCw } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** What went wrong and a way to try again. */
export function Problem({ title, detail, onRetry }: { title: string; detail?: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="rounded-2xl border-2 border-destructive/40 p-5">
      <p className="text-lg font-bold">{title}</p>
      {detail && <p className="mt-1 text-muted-foreground">{detail}</p>}
      {onRetry && (
        <Button type="button" variant="outline" className="mt-4" onClick={onRetry} leftIcon={<RefreshCw className="h-4 w-4" />}>
          Try again
        </Button>
      )}
    </div>
  );
}

/** Nothing here yet: says what to do, with the action. */
export function Empty({ title, detail, art, children, className }: { title: string; detail?: string; art?: ReactNode; children?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col items-start gap-3 rounded-2xl border-2 border-dashed border-foreground/15 p-5 sm:p-7", className)}>
      {art}
      <div>
        <p className="text-xl font-bold">{title}</p>
        {detail && <p className="mt-1 max-w-[48ch] text-muted-foreground">{detail}</p>}
      </div>
      {children}
    </div>
  );
}

export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="-ml-1 mb-3 inline-flex min-h-touch items-center gap-1 rounded-full pr-3 font-semibold text-muted-foreground hover:text-foreground">
      <ChevronLeft className="h-5 w-5" />
      {children}
    </Link>
  );
}

/** A large tappable row that leads somewhere. */
export function RowLink({ href, title, detail }: { href: string; title: string; detail?: ReactNode }) {
  return (
    <Link href={href} className="flex min-h-[64px] items-center justify-between gap-4 py-3 hover:bg-foreground/[0.03]">
      <span className="min-w-0">
        <span className="block text-lg font-semibold">{title}</span>
        {detail && <span className="block truncate text-sm text-muted-foreground">{detail}</span>}
      </span>
      <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" />
    </Link>
  );
}
