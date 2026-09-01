import type { ReactNode } from "react";
import { ToolArt } from "@/components/three/tool-art";
import { cn } from "@/lib/utils";

/** Empty and error states: what happened, what to do, and the button that does it. */
export function Notice({
  title,
  children,
  action,
  trade,
  role,
  className,
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  trade?: string;
  role?: "alert" | "status";
  className?: string;
}) {
  return (
    <div role={role} className={cn("flex flex-col items-start gap-3 rounded-3xl bg-card p-6 sm:p-8", className)}>
      {trade && <ToolArt trade={trade} className="h-28 w-28" />}
      <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
      {children && <p className="max-w-[48ch] text-muted-foreground">{children}</p>}
      {action && <div className="mt-1 flex flex-wrap gap-2">{action}</div>}
    </div>
  );
}
