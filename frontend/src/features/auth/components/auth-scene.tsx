"use client";

import { motion, useReducedMotion } from "motion/react";
import { ToolArt, type Trade } from "@/components/three/tool-art";
import { cn } from "@/lib/utils";

// Where each tool sits in the square, as percentages.
const TOOLS: Array<{ trade: Trade; className: string; delay: number }> = [
  { trade: "general-handyman", className: "left-[18%] top-[18%] w-[64%]", delay: 0 },
  { trade: "plumbing", className: "left-0 top-0 w-[32%]", delay: 0.1 },
  { trade: "electrician", className: "right-0 top-[4%] w-[28%]", delay: 0.18 },
  { trade: "painting", className: "bottom-0 left-[3%] w-[29%]", delay: 0.26 },
  { trade: "carpentry", className: "bottom-[2%] right-0 w-[33%]", delay: 0.34 },
];

/** The colour field beside the sign-in forms. Decorative, apart from one line. */
export function AuthScene({ className }: { className?: string }) {
  const reduce = useReducedMotion();

  return (
    <aside
      className={cn(
        "flex flex-col justify-between gap-6 overflow-hidden rounded-[28px] bg-enamel p-6 text-white sm:p-8 xl:p-12",
        className
      )}
    >
      <p className="max-w-[15ch] text-balance font-display text-3xl lg:text-5xl xl:text-6xl">The people who fix things, near you.</p>
      <div aria-hidden="true" className="relative mx-auto aspect-square w-full max-w-[17rem] lg:max-w-[min(30rem,52vh)]">
        {TOOLS.map((tool) => (
          <motion.div
            key={tool.trade}
            className={cn("absolute", tool.className)}
            initial={reduce ? false : { opacity: 0, y: 28, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 210, damping: 20, delay: tool.delay }}
          >
            <ToolArt trade={tool.trade} priority={tool.delay === 0} sizes="(min-width: 1024px) 300px, 180px" className="h-auto w-full" />
          </motion.div>
        ))}
      </div>
      <p className="text-sm text-white/80">Plumbing, electrical, carpentry, painting, repairs and cleaning across Goa.</p>
    </aside>
  );
}
