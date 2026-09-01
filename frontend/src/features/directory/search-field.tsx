"use client";

import { useEffect, useRef, useState } from "react";
import { Crosshair, Loader2, Search, X } from "@/components/icons";
import { Button } from "@/components/ui/button";

export function SearchHero({
  q,
  onSearch,
  near,
  locating,
  onNearMe,
  onStopNearMe,
}: {
  q: string;
  onSearch: (q: string) => void;
  near: boolean;
  locating: boolean;
  onNearMe: () => void;
  onStopNearMe: () => void;
}) {
  const [text, setText] = useState(q);
  const sent = useRef(q);

  // Follow the URL when it changes from outside (back button, clear filters).
  useEffect(() => {
    if (q !== sent.current) {
      sent.current = q;
      setText(q);
    }
  }, [q]);

  useEffect(() => {
    const value = text.trim();
    if (value === sent.current) return;
    const timer = setTimeout(() => {
      sent.current = value;
      onSearch(value);
    }, 350);
    return () => clearTimeout(timer);
  }, [text, onSearch]);

  return (
    <div className="rounded-3xl bg-enamel p-5 text-white sm:p-8">
      <h1 className="font-display text-[2.6rem] sm:text-6xl">Find a worker</h1>
      <form role="search" onSubmit={(e) => e.preventDefault()} className="mt-5 flex flex-col gap-2 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Search by name, trade or task</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-xl text-muted-foreground" />
          <input
            type="search"
            enterKeyHint="search"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Name, trade or task"
            className="h-14 w-full rounded-full bg-card pl-12 pr-12 text-base text-foreground placeholder:text-muted-foreground focus-visible:ring-marigold [&::-webkit-search-cancel-button]:hidden"
          />
          {text && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setText("")}
              className="absolute right-1.5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground"
            >
              <X />
            </button>
          )}
        </label>
        <Button
          type="button"
          variant="accent"
          size="lg"
          aria-pressed={near}
          onClick={near ? onStopNearMe : onNearMe}
          disabled={locating}
        >
          {locating ? <Loader2 className="animate-spin" /> : near ? <X /> : <Crosshair />}
          {locating ? "Finding you" : near ? "Near you" : "Near me"}
        </Button>
      </form>
    </div>
  );
}
