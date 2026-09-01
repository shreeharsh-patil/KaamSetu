"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Star } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { ToolArt } from "@/components/three/tool-art";
import { directoryApi, DIRECTORY_KEYS, type DirectoryQuery } from "@/features/workers/directory";

const QUERY: DirectoryQuery = { sort: "rating", limit: 6 };

/** Live from the directory. If nobody is listed, the section is simply not there. */
export function People() {
  const { data } = useQuery({ queryKey: DIRECTORY_KEYS.search(QUERY), queryFn: () => directoryApi.search(QUERY) });
  const workers = data?.workers ?? [];
  if (!workers.length) return null;

  return (
    <section className="mx-auto w-full max-w-[1560px] px-5 py-20 sm:px-8 lg:px-12 lg:py-32">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h2 className="font-display max-w-[12ch] text-[clamp(2.75rem,7vw,7rem)]">See who&apos;s out there.</h2>
        <Button asChild size="lg" variant="outline">
          <Link href="/workers">Browse all workers</Link>
        </Button>
      </div>
      <ul className="mt-10 border-t-2 border-foreground lg:mt-16">
        {workers.map((w) => (
          <li key={w.id} className="border-b-2 border-foreground/15">
            <Link
              href={`/workers/${w.id}`}
              className="group relative grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 overflow-hidden py-5 transition-[padding,background-color] duration-300 ease-settle hover:bg-marigold hover:text-ink sm:hover:px-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_9rem_8rem] lg:py-4"
            >
              <span className="font-display truncate text-[clamp(1.6rem,3.6vw,3.25rem)] leading-[1.15]">{w.displayName}</span>
              <span className="row-start-2 flex items-center gap-3 text-lg lg:row-start-auto">
                <ToolArt
                  trade={w.category?.slug}
                  sizes="96px"
                  className="-my-3 h-14 w-14 transition-transform duration-500 ease-settle group-hover:-rotate-12 group-hover:scale-125 lg:h-20 lg:w-20"
                />
                <span>
                  {w.category?.name ?? "Handyman"}
                  {w.city && <span className="block text-base opacity-70">{w.city}</span>}
                </span>
              </span>
              <span className="flex items-center justify-end gap-1.5 text-lg font-semibold tabular-nums lg:justify-start">
                {w.rating.count > 0 ? (
                  <>
                    <Star weight="fill" className="h-5 w-5" />
                    {w.rating.average.toFixed(1)}
                    <span className="font-normal opacity-70">({w.rating.count})</span>
                  </>
                ) : (
                  <span className="font-normal opacity-70">New here</span>
                )}
              </span>
              <span className="text-right text-lg font-semibold tabular-nums">
                {w.hourlyRate ? `₹${w.hourlyRate.toLocaleString("en-IN")} an hour` : "Asks per job"}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
