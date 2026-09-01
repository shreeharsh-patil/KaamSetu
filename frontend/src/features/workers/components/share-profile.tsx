"use client";

import { useState } from "react";
import { Share } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import type { WorkerProfile } from "../types";

/** Opens the phone's share sheet (WhatsApp and the rest), or copies the link where there is none. */
export function ShareProfile({ profile, trade }: { profile: WorkerProfile; trade: string | null }) {
  const [shownLink, setShownLink] = useState<string | null>(null);

  const copy = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      toast.done("Link copied");
    } catch {
      // No clipboard (older phone or not https): show it to copy by hand.
      setShownLink(url);
    }
  };

  const share = async () => {
    const url = `${window.location.origin}/workers/${profile.id}`;
    if (!navigator.share) return copy(url);
    try {
      await navigator.share({ title: `${profile.displayName} on KaamSetu`, text: trade ? `Book ${profile.displayName} for ${trade.toLowerCase()} work.` : `Book ${profile.displayName}.`, url });
    } catch (error) {
      if (!(error instanceof Error && error.name === "AbortError")) await copy(url);
    }
  };

  return (
    <div>
      <Button variant="accent" size="lg" className="w-full" onClick={share} leftIcon={<Share className="h-5 w-5" />}>
        Share my profile
      </Button>
      {shownLink && (
        <input
          readOnly
          aria-label="Your profile link"
          value={shownLink}
          onFocus={(event) => event.target.select()}
          className="mt-2 h-12 w-full rounded-lg border-2 border-input bg-card px-3"
        />
      )}
    </div>
  );
}
