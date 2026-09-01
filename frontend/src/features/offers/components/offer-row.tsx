"use client";

import Link from "next/link";
import { ToolArt } from "@/components/three/tool-art";
import { formatMoney } from "@/lib/money/format-money";
import { cn } from "@/lib/utils";
import { formatKm, formatWhen, jobTrade } from "@/features/workers/components/format";
import type { WorkerOffer } from "../api";
import { CountdownBar } from "./countdown-bar";
import { timeLeft } from "./use-countdown";

export function OfferRow({ offer, now }: { offer: WorkerOffer; now: number }) {
  const left = timeLeft(offer.expiresAt, offer.createdAt, now);
  return (
    <Link href={`/worker/offers/${offer.id}`} className="block rounded-2xl bg-card p-4 transition-transform active:scale-[0.98] sm:p-5">
      <div className="flex items-start gap-4">
        <ToolArt trade={jobTrade(offer.categorySlug || offer.category, offer.title)} className="h-16 w-16 shrink-0" sizes="64px" />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-3">
            <span className="font-display text-3xl tabular-nums">
              {offer.estimatedAmount ? formatMoney(offer.estimatedAmount) : <span className="text-xl">Pay to agree</span>}
            </span>
            <span className="text-lg font-bold tabular-nums">{formatKm(offer.distanceKm)}</span>
          </div>
          <p className="mt-1 truncate text-lg font-semibold">{offer.title}</p>
          <p className="truncate text-sm text-muted-foreground">
            {offer.approximateLocality}, {formatWhen(offer.preferredTime)}
          </p>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-3">
        <CountdownBar fraction={left.fraction} urgent={left.urgent} className="flex-1" />
        <span className={cn("shrink-0 text-sm font-bold tabular-nums", (left.urgent || left.expired) && "text-destructive")}>
          {left.expired ? "Timed out" : `${left.label} left`}
        </span>
      </div>
      {offer.urgency === "EMERGENCY" && (
        <p className="mt-3 inline-block rounded-full bg-rani px-3 py-1 text-sm font-bold text-white">Urgent, needed now</p>
      )}
    </Link>
  );
}
