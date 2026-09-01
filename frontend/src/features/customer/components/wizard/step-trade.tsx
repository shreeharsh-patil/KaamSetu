"use client";

import { Mic } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ToolArt } from "@/components/three/tool-art";
import { Press } from "@/components/motion";
import { LoadError } from "@/features/jobs/components/load-error";
import type { ServiceCategory } from "@/features/jobs/types";
import { cn } from "@/lib/utils";
import { Question } from "./question";

export function StepTrade({
  categories,
  isLoading,
  isError,
  onRetry,
  selected,
  onPick,
  onVoice,
}: {
  categories?: ServiceCategory[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  selected: string;
  onPick: (id: string) => void;
  onVoice: () => void;
}) {
  const active = categories?.filter((c) => c.active !== false) ?? [];

  return (
    <Question title="What needs fixing?">
      <Button type="button" variant="secondary" onClick={onVoice} leftIcon={<Mic className="h-5 w-5" />} className="mb-5">
        Say it instead of typing
      </Button>
      {isError ? (
        <LoadError what="the services" onRetry={onRetry} />
      ) : isLoading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-40 rounded-2xl" />
          ))}
        </div>
      ) : active.length === 0 ? (
        <p className="text-muted-foreground">No services are open for booking right now. Please check back later.</p>
      ) : (
        <div role="radiogroup" aria-label="Service" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {active.map((category) => (
            <Press key={category.id}>
              <button
                type="button"
                role="radio"
                aria-checked={selected === category.id}
                onClick={() => onPick(category.id)}
                className={cn(
                  "flex h-full w-full flex-col items-start rounded-2xl p-3 text-left",
                  selected === category.id ? "bg-marigold text-ink" : "bg-card hover:bg-foreground/[0.06]"
                )}
              >
                <ToolArt trade={category.slug} className="mx-auto h-24 w-24 sm:h-28 sm:w-28" sizes="112px" />
                <span className="mt-2 text-lg font-bold leading-tight">{category.name}</span>
              </button>
            </Press>
          ))}
        </div>
      )}
    </Question>
  );
}
