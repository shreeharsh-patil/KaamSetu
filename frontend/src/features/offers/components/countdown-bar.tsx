import { cn } from "@/lib/utils";

/** Drains left to right as the offer runs out. Decorative: the time is written beside it. */
export function CountdownBar({ fraction, urgent, className, tone = "bg-primary" }: { fraction: number; urgent: boolean; className?: string; tone?: string }) {
  return (
    <div aria-hidden className={cn("h-2 w-full overflow-hidden rounded-full bg-foreground/10", className)}>
      <div
        className={cn("h-full w-full origin-left rounded-full transition-transform duration-1000 ease-linear motion-reduce:transition-none", urgent ? "bg-rani" : tone)}
        style={{ transform: `scaleX(${fraction})` }}
      />
    </div>
  );
}
