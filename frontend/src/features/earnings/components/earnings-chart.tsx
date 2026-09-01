"use client";

import { useState, type PointerEvent } from "react";
import { formatMoney } from "@/lib/money/format-money";
import { cn } from "@/lib/utils";
import type { Bucket } from "../buckets";

// Checked with the dataviz palette validator on the light and dark card surfaces.
const EARNED = "bg-[#14936F]";
const SPENT = "bg-[#C98500]";

const HEIGHT = 190;

/** A round number at or above `value`, for the ends of the axis. */
function niceCeil(value: number): number {
  if (value <= 0) return 0;
  const unit = 10 ** Math.floor(Math.log10(value));
  return [1, 2, 2.5, 5, 10].map((m) => m * unit).find((n) => n >= value)!;
}

const tick = (n: number) => (n >= 1000 ? `${+(n / 1000).toFixed(1)}K` : String(n));

function Key({ swatch, label, value }: { swatch?: string; label: string; value: number }) {
  return (
    <div>
      <dt className="flex items-center gap-1.5 text-sm text-muted-foreground">
        {swatch && <span aria-hidden className={cn("h-3 w-3 rounded-sm", swatch)} />}
        {label}
      </dt>
      <dd className="text-xl font-bold tabular-nums">{formatMoney(value)}</dd>
    </div>
  );
}

/**
 * Money in above the line, money out below it, one shared scale.
 * Tap or drag across to read a day; the table view carries the same figures.
 */
export function EarningsChart({ buckets, title }: { buckets: Bucket[]; title: string }) {
  const [picked, setPicked] = useState<string | null>(null);
  const [table, setTable] = useState(false);

  const lastActive = [...buckets].reverse().find((b) => b.earned || b.spent);
  const selected = buckets.find((b) => b.key === picked) ?? lastActive ?? buckets[buckets.length - 1]!;

  const top = niceCeil(Math.max(...buckets.map((b) => b.earned)));
  const bottom = niceCeil(Math.max(...buckets.map((b) => b.spent)));
  const range = top + bottom || 1;
  const zero = top + bottom ? (top / range) * HEIGHT : HEIGHT;
  const px = (value: number) => (value > 0 ? Math.max(3, (value / range) * HEIGHT) : 0);

  const scrub = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const index = Math.floor(((event.clientX - box.left) / box.width) * buckets.length);
    const bucket = buckets[Math.min(buckets.length - 1, Math.max(0, index))];
    if (bucket) setPicked(bucket.key);
  };

  return (
    <figure className="rounded-2xl bg-card p-5">
      <figcaption className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold">{title}</h2>
        <button type="button" hidden={top + bottom === 0} aria-pressed={table} onClick={() => setTable(!table)} className="min-h-touch shrink-0 text-sm font-semibold underline underline-offset-4">
          {table ? "Show chart" : "Show table"}
        </button>
      </figcaption>

      {top + bottom === 0 ? (
        <p className="mt-2 py-8 text-muted-foreground">No money in or out in these days. Finished jobs and expenses are drawn here.</p>
      ) : table ? (
        <div className="mt-2 max-h-80 overflow-y-auto">
          <table className="w-full text-sm tabular-nums">
            <thead>
              <tr className="border-b border-border text-left text-muted-foreground">
                <th className="py-2 font-medium">Date</th>
                <th className="py-2 text-right font-medium">Earned</th>
                <th className="py-2 text-right font-medium">Spent</th>
                <th className="py-2 text-right font-medium">Net</th>
              </tr>
            </thead>
            <tbody>
              {/* Newest first, and only the days that had money. */}
              {buckets.filter((b) => b.earned || b.spent).reverse().map((b) => (
                <tr key={b.key} className="border-b border-border">
                  <th scope="row" className="py-2 text-left font-medium">{b.label}</th>
                  <td className="py-2 text-right">{formatMoney(b.earned)}</td>
                  <td className="py-2 text-right">{formatMoney(b.spent)}</td>
                  <td className="py-2 text-right font-bold">{formatMoney(b.earned - b.spent)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <>
          <div aria-live="polite" className="mt-2">
            <p className="font-semibold">{selected.label}</p>
            <dl className="mt-1 grid grid-cols-3 gap-2">
              <Key swatch={EARNED} label="Earned" value={selected.earned} />
              <Key swatch={SPENT} label="Spent" value={selected.spent} />
              <Key label="Net" value={selected.earned - selected.spent} />
            </dl>
          </div>

          <div className="mt-4 flex gap-2">
            <div aria-hidden className="relative w-9 shrink-0 text-right text-xs tabular-nums text-muted-foreground" style={{ height: HEIGHT }}>
              {top > 0 && <span className="absolute right-0 top-0 -translate-y-1/2">{tick(top)}</span>}
              <span className="absolute right-0 -translate-y-1/2" style={{ top: zero }}>0</span>
              {bottom > 0 && <span className="absolute bottom-0 right-0 translate-y-1/2">{tick(bottom)}</span>}
            </div>
            <div className="min-w-0 flex-1">
              <div className="relative" style={{ height: HEIGHT, touchAction: "pan-y" }} onPointerDown={scrub} onPointerMove={scrub}>
                {[0, zero, HEIGHT].map((y, i) => (
                  <span key={i} aria-hidden className={cn("absolute inset-x-0 h-px", y === zero ? "bg-foreground/35" : "bg-border")} style={{ top: y }} />
                ))}
                <div className="relative flex h-full gap-0.5">
                  {buckets.map((b) => (
                    <button
                      key={b.key}
                      type="button"
                      onFocus={() => setPicked(b.key)}
                      onClick={() => setPicked(b.key)}
                      aria-label={`${b.label}: earned ${formatMoney(b.earned)}, spent ${formatMoney(b.spent)}`}
                      className={cn(
                        "relative h-full min-w-0 flex-1 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        b.key === selected.key && "bg-foreground/[0.07]"
                      )}
                    >
                      <span
                        className={cn("absolute left-1/2 w-full max-w-[24px] -translate-x-1/2 rounded-t", EARNED)}
                        style={{ bottom: HEIGHT - zero, height: px(b.earned) }}
                      />
                      <span
                        className={cn("absolute left-1/2 w-full max-w-[24px] -translate-x-1/2 rounded-b", SPENT)}
                        style={{ top: zero + 1, height: px(b.spent) }}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div aria-hidden className="mt-3 flex gap-0.5 text-xs text-muted-foreground">
                {buckets.map((b) => (
                  <span key={b.key} className="flex min-w-0 flex-1 justify-center whitespace-nowrap">{b.axis}</span>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </figure>
  );
}
