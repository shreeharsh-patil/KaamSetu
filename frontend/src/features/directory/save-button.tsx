"use client";

import { motion } from "motion/react";
import { Bookmark } from "@/components/icons";
import { cn } from "@/lib/utils";

export function SaveButton({
  saved,
  name,
  onToggle,
  className,
}: {
  saved: boolean;
  name: string;
  onToggle: () => void;
  className?: string;
}) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.86 }}
      onClick={onToggle}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${name} from saved workers` : `Save ${name}`}
      className={cn(
        "flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xl transition-colors",
        saved ? "bg-marigold text-ink" : "hover:bg-foreground/[0.07]",
        className
      )}
    >
      <Bookmark weight={saved ? "fill" : "bold"} />
    </motion.button>
  );
}
