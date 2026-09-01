"use client";

import { useQuery } from "@tanstack/react-query";
import { directoryApi, DIRECTORY_KEYS } from "@/features/workers/directory";
import { formatINR } from "@/lib/utils";

/** What finished jobs of this kind have really cost. Says nothing without enough of them. */
export function PriceNote({ categoryId }: { categoryId: string }) {
  const { data } = useQuery({ queryKey: DIRECTORY_KEYS.priceGuide, queryFn: directoryApi.priceGuide, retry: false });
  const entry = data?.entries.find((e) => e.category.id === categoryId);
  if (!entry || entry.low === null || entry.high === null || entry.typical === null) return null;

  return (
    <div className="rounded-2xl bg-sky p-5 text-ink">
      <p className="font-semibold">Usual price for {entry.category.name.toLowerCase()}</p>
      <p className="font-display mt-1 text-3xl tabular-nums">{formatINR(entry.typical)}</p>
      <p className="mt-2 text-sm">
        Prices recorded on {entry.sampleSize} finished jobs ran from {formatINR(entry.low)} to {formatINR(entry.high)}. Agree
        yours with your worker before work starts.
      </p>
    </div>
  );
}
