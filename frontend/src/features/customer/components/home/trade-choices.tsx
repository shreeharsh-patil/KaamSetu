"use client";

import Link from "next/link";
import { Mic } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Panel, SectionHead } from "@/components/ui/panel";
import { Skeleton } from "@/components/ui/skeleton";
import { Press } from "@/components/motion";
import { ToolArt } from "@/components/three/tool-art";
import type { ServiceCategory } from "@/features/jobs/types";
import { LoadError } from "@/features/jobs/components/load-error";

interface Props {
  categories?: ServiceCategory[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}

const bookHref = (category: ServiceCategory) => `/customer/jobs/new?category=${encodeURIComponent(category.slug)}`;
const active = (categories?: ServiceCategory[]) => categories?.filter((c) => c.active !== false) ?? [];

/** Nothing under way: the whole panel is the way into a booking. */
export function StartPanel({ name, categories, isLoading, isError, onRetry }: Props & { name: string }) {
  return (
    <Panel tone="marigold">
      <h1 className="font-display max-w-[14ch] text-4xl sm:text-5xl">
        {name ? `${name}, what needs fixing?` : "What needs fixing?"}
      </h1>
      <div className="mt-6">
        {isError ? (
          <div className="rounded-2xl bg-card text-card-foreground">
            <LoadError what="the services" onRetry={onRetry} />
          </div>
        ) : isLoading ? (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 xl:grid-cols-5" aria-busy="true" aria-label="Loading services">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-28 rounded-2xl bg-ink/10" />
            ))}
          </div>
        ) : (
          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 xl:grid-cols-5">
            {active(categories).map((category) => (
              <li key={category.id}>
                <Press className="h-full">
                  <Link
                    href={bookHref(category)}
                    className="flex h-full flex-col items-center rounded-2xl bg-white/45 p-2 text-center hover:bg-white/70"
                  >
                    <ToolArt trade={category.slug} className="h-20 w-20 sm:h-24 sm:w-24" sizes="96px" />
                    <span className="mt-1 text-sm font-bold leading-tight">{category.name}</span>
                  </Link>
                </Press>
              </li>
            ))}
          </ul>
        )}
      </div>
      <Button asChild className="mt-5 w-full bg-ink text-white hover:bg-ink/85 sm:w-auto">
        <Link href="/customer/jobs/new?source=voice">
          <Mic className="h-5 w-5" />
          Say it instead
        </Link>
      </Button>
    </Panel>
  );
}

/** A job is already under way: another booking stays one tap away, quietly. */
export function TradeStrip({ categories }: { categories?: ServiceCategory[] }) {
  if (!active(categories).length) return null;
  return (
    <section aria-labelledby="book-more">
      <SectionHead id="book-more" title="Book another job" />
      <ul className="scrollbar-hide -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
        {active(categories).map((category) => (
          <li key={category.id} className="shrink-0">
            <Link href={bookHref(category)} className="flex h-full w-28 flex-col items-center rounded-2xl bg-card p-2 text-center hover:bg-foreground/[0.06]">
              <ToolArt trade={category.slug} className="h-16 w-16" sizes="64px" />
              <span className="mt-1 text-sm font-semibold leading-tight">{category.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
