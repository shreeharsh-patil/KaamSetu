import { cn } from "@/lib/utils";

/** A K whose arms are the open jaw of a spanner, closed on a nut. Drawn on a 48 unit square. */
export const MARK_K = "M9 8H18V18.5L26.5 8H40V13.5H33.5L27.5 24L33.5 34.5H40V40H26.5L18 29.5V40H9Z";
export const MARK_NUT = "M43 24L40 29.196H34L31 24L34 18.804H40Z";

/** The letter itself. The K takes the text colour, the nut is set by --logo-nut. */
export function MarkPaths() {
  return (
    <>
      <path d={MARK_K} fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path
        d={MARK_NUT}
        style={{ fill: "var(--logo-nut, #FFB619)", stroke: "var(--logo-nut, #FFB619)" }}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </>
  );
}

/** The mark on its own, for places too narrow for the name. */
export function BrandMark({ size = 36, className }: { size?: number; className?: string }) {
  return (
    <svg viewBox="7 6 38 36" width={size} height={size} role="img" aria-label="KaamSetu" className={className}>
      <MarkPaths />
    </svg>
  );
}

/** The logo: the mark is the first letter of the name. Size it with a text size. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span role="img" aria-label="KaamSetu" className={cn("inline-flex items-baseline whitespace-nowrap font-display text-[1.6rem]", className)}>
      <svg viewBox="8 7 35.8 34" aria-hidden className="mr-[-0.02em] h-[0.72em] w-auto shrink-0">
        <MarkPaths />
      </svg>
      <span aria-hidden>aamSetu</span>
    </span>
  );
}
