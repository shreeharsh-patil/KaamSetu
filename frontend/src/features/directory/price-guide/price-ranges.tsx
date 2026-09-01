import Link from "next/link";
import { ToolArt } from "@/components/three/tool-art";
import type { PriceGuideEntry } from "@/features/workers/directory";
import { formatINR } from "@/lib/utils";

export type Priced = PriceGuideEntry & { low: number; typical: number; high: number };

/** A round rupee figure at or above the largest value, split into four steps. */
function axisMax(value: number) {
  const power = 10 ** Math.floor(Math.log10(value / 4 || 1));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s * 4 >= value) ?? power * 10;
  return step * 4;
}

const short = (n: number) =>
  n >= 1000 ? `₹${(n / 1000).toLocaleString("en-IN", { maximumFractionDigits: 1 })}k` : `₹${n}`;

const layout = "sm:grid sm:grid-cols-[14rem_minmax(0,1fr)_7rem] sm:items-center sm:gap-5";

/** The middle half of finished jobs for each trade, with the middle price marked, on one scale. */
export function PriceRanges({ entries }: { entries: Priced[] }) {
  const max = axisMax(Math.max(...entries.map((e) => e.high)));
  const ticks = [0, 1, 2, 3, 4].map((i) => (max / 4) * i);
  const at = (n: number) => `${(n / max) * 100}%`;

  return (
    <div>
      <div aria-hidden className={layout}>
        <span />
        <div className="relative mx-2 h-5 text-xs tabular-nums text-muted-foreground">
          {ticks.map((tick, i) => (
            <span
              key={tick}
              className="absolute"
              style={{ left: at(tick), transform: `translateX(-${i * 25}%)` }}
            >
              {short(tick)}
            </span>
          ))}
        </div>
      </div>
      <ul className="divide-y">
        {entries.map((entry) => {
          const summary = `${entry.category.name}: typical ${formatINR(entry.typical)}, most often ${formatINR(
            entry.low
          )} to ${formatINR(entry.high)}, from ${entry.sampleSize} finished jobs`;
          return (
            <li key={entry.category.id}>
              <Link
                href={`/workers?category=${entry.category.slug}`}
                aria-label={`${summary}. See workers.`}
                className={`group block rounded-xl py-4 hover:bg-foreground/[0.03] ${layout}`}
              >
                <div className="flex items-center gap-3">
                  <ToolArt trade={entry.category.slug} className="h-14 w-14 shrink-0" sizes="56px" />
                  <div className="min-w-0 flex-1">
                    <p className="text-lg font-bold leading-tight">{entry.category.name}</p>
                    <p className="text-sm text-muted-foreground">{entry.sampleSize} finished jobs</p>
                  </div>
                  <p className="text-right sm:hidden">
                    <span className="font-display block text-3xl tabular-nums">{formatINR(entry.typical)}</span>
                    <span className="text-xs text-muted-foreground">typical</span>
                  </p>
                </div>

                <div className="mx-2 mt-2 sm:mt-0">
                  <div className="relative h-8">
                    {ticks.map((tick) => (
                      <span key={tick} aria-hidden className="absolute inset-y-0 w-px bg-border" style={{ left: at(tick) }} />
                    ))}
                    <span
                      aria-hidden
                      className="absolute top-2 h-4 min-w-[6px] rounded-[4px] bg-primary/30 transition-colors group-hover:bg-primary/50"
                      style={{ left: at(entry.low), width: at(entry.high - entry.low) }}
                    />
                    <span
                      aria-hidden
                      className="absolute top-0.5 h-7 w-2 -translate-x-1/2 rounded-full bg-primary ring-2 ring-card"
                      style={{ left: at(entry.typical) }}
                    />
                  </div>
                  <p className="mt-1 flex justify-between gap-3 text-sm tabular-nums text-muted-foreground">
                    <span>From {formatINR(entry.low)}</span>
                    <span>to {formatINR(entry.high)}</span>
                  </p>
                </div>

                <p className="hidden text-right sm:block">
                  <span className="font-display block text-3xl tabular-nums">{formatINR(entry.typical)}</span>
                  <span className="text-xs text-muted-foreground">typical</span>
                </p>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
