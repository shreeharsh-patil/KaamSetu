"use client";

import Link from "next/link";
import { Bookmark, Flag, Share } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import type { PublicWorkerProfile } from "@/features/reviews/types";
import { formatINR } from "@/lib/utils";

interface Ask {
  href: string;
  name: string;
}

function Rate({ worker }: { worker: PublicWorkerProfile }) {
  return worker.hourlyRate ? (
    <p>
      <span className="font-display text-3xl tabular-nums lg:text-5xl">{formatINR(worker.hourlyRate)}</span>
      <span className="text-sm"> per hour</span>
    </p>
  ) : (
    <p className="font-semibold">Price agreed job by job</p>
  );
}

/** Desktop: rate and the main action, beside the profile. */
export function AskPanel({ worker, ask }: { worker: PublicWorkerProfile; ask: Ask | null }) {
  return (
    <div className="rounded-3xl bg-marigold p-6 text-ink">
      <Rate worker={worker} />
      {worker.rateNote && <p className="mt-1 text-sm">{worker.rateNote}</p>}
      {ask && (
        <Button asChild size="lg" className="mt-5 w-full bg-ink text-white hover:bg-ink/85 dark:bg-ink dark:text-white">
          <Link href={ask.href}>Ask {ask.name} first</Link>
        </Button>
      )}
      {ask && (
        <p className="mt-3 text-sm">
          {ask.name} is offered your job first. If they cannot take it, nearby workers are offered it.
        </p>
      )}
    </div>
  );
}

/** Phone: the same action, pinned under the thumb. */
export function StickyAsk({ worker, ask }: { worker: PublicWorkerProfile; ask: Ask }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-card px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 lg:hidden">
      <div className="mx-auto flex max-w-xl items-center justify-between gap-4">
        <Rate worker={worker} />
        <Button asChild variant="accent" className="min-w-0 flex-1">
          <Link href={ask.href}>
            <span className="truncate">Ask {ask.name} first</span>
          </Link>
        </Button>
      </div>
    </div>
  );
}

export function ProfileActions({
  worker,
  saved,
  canSave,
  onToggleSave,
  onReport,
}: {
  worker: PublicWorkerProfile;
  saved: boolean;
  canSave: boolean;
  onToggleSave: () => void;
  onReport?: () => void;
}) {
  const share = async () => {
    const url = `${window.location.origin}/workers/${worker.id}`;
    const title = `${worker.name}${worker.category ? `, ${worker.category.name}` : ""} on KaamSetu`;
    try {
      if (navigator.share) await navigator.share({ title, url });
      else {
        await navigator.clipboard.writeText(url);
        toast.done("Link copied");
      }
    } catch (error) {
      // Closing the share sheet is not a failure.
      if ((error as Error).name !== "AbortError") toast.problem("Could not share. Copy the address from your browser.");
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        {canSave && (
          <Button
            variant={saved ? "default" : "outline"}
            className="flex-1"
            aria-pressed={saved}
            onClick={onToggleSave}
          >
            <Bookmark weight={saved ? "fill" : "bold"} />
            {saved ? "Saved" : "Save"}
          </Button>
        )}
        <Button variant="outline" className="flex-1" onClick={share}>
          <Share />
          Share
        </Button>
      </div>
      {onReport && (
        <Button variant="ghost" size="sm" className="h-11 w-full text-muted-foreground" onClick={onReport}>
          <Flag />
          Report this profile
        </Button>
      )}
    </div>
  );
}
