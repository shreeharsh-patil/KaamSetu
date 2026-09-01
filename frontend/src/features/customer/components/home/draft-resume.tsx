"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { clearJobDraft, readJobDraft } from "../../draft-storage";

/** A booking that was started and not sent. */
export function DraftResume() {
  const [title, setTitle] = useState<string | null>(null);

  useEffect(() => {
    const draft = readJobDraft();
    if (draft?.description?.trim()) setTitle(draft.title?.trim() || draft.description.trim());
  }, []);

  if (title === null) return null;

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl border-2 border-dashed border-foreground/30 p-4">
      <div className="min-w-0 flex-1 basis-52">
        <p className="font-bold">You have a booking half done</p>
        <p className="truncate text-sm text-muted-foreground">{title}</p>
      </div>
      <div className="flex gap-2">
        <Button asChild size="sm">
          <Link href="/customer/jobs/new?step=6">Finish it</Link>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            clearJobDraft();
            setTitle(null);
          }}
        >
          Discard
        </Button>
      </div>
    </div>
  );
}
