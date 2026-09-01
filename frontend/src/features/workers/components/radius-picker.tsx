"use client";

import { motion } from "motion/react";
import { Minus, Plus } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { softSpring } from "@/components/motion";

const MIN = 1;
const MAX = 100;
/** Square root scale, so the everyday 2 to 25 km gets most of the picture. */
const scaleFor = (km: number) => 0.12 + 0.88 * Math.sqrt(km / MAX);

/** How far from home a worker will travel, drawn as a circle around them. */
export function RadiusPicker({ value, onChange }: { value: number; onChange: (km: number) => void }) {
  const set = (km: number) => onChange(Math.min(MAX, Math.max(MIN, Math.round(km))));
  return (
    <div>
      <div className="relative mx-auto aspect-square w-full max-w-[17rem] overflow-hidden rounded-full bg-secondary" aria-hidden>
        <motion.div
          className="absolute inset-0 rounded-full border-4 border-primary bg-sky dark:bg-enamel"
          initial={false}
          animate={{ scale: scaleFor(value) }}
          transition={softSpring}
        />
        <span className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-ink bg-marigold" />
        <span className="absolute left-1/2 top-[56%] -translate-x-1/2 text-sm font-bold text-ink dark:text-white">You</span>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <Button type="button" variant="secondary" className="h-14 w-14 p-0" aria-label="1 km less" disabled={value <= MIN} onClick={() => set(value - 1)}>
          <Minus className="h-6 w-6" />
        </Button>
        <output className="font-display text-5xl tabular-nums">{value} km</output>
        <Button type="button" variant="secondary" className="h-14 w-14 p-0" aria-label="1 km more" disabled={value >= MAX} onClick={() => set(value + 1)}>
          <Plus className="h-6 w-6" />
        </Button>
      </div>
      <input
        type="range"
        min={MIN}
        max={MAX}
        value={value}
        aria-label="Work distance in kilometres"
        onChange={(event) => set(Number(event.target.value))}
        className="mt-2 h-11 w-full accent-primary"
      />
    </div>
  );
}
