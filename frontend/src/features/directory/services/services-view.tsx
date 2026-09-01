"use client";

import Link from "next/link";
import { useQueries, useQuery } from "@tanstack/react-query";
import { ToolArt } from "@/components/three/tool-art";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { workersApi } from "@/features/workers/api";
import { cn } from "@/lib/utils";
import { Notice } from "../notice";

export function ServicesView() {
  const categories = useQuery({
    queryKey: ["categories"],
    queryFn: () => workersApi.categories(),
    staleTime: 10 * 60_000,
  });
  const list = categories.data ?? [];
  const skills = useQueries({
    queries: list.map((c) => ({
      queryKey: ["categories", c.id, "skills"],
      queryFn: () => workersApi.skills(c.id),
      staleTime: 10 * 60_000,
    })),
  });

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-4 sm:px-6 sm:py-8">
      <header className="rounded-3xl bg-enamel p-5 text-white sm:p-10">
        <h1 className="font-display max-w-[14ch] text-[2.6rem] sm:text-7xl">What we can send someone for</h1>
        {list.length > 0 && (
          <nav aria-label="Trades" className="mt-6 flex flex-wrap gap-2">
            {list.map((c) => (
              <a
                key={c.id}
                href={`#${c.slug}`}
                className="flex h-11 items-center rounded-full bg-white/10 px-4 text-sm font-semibold hover:bg-marigold hover:text-ink"
              >
                {c.name}
              </a>
            ))}
          </nav>
        )}
      </header>

      {categories.isPending ? (
        <div aria-busy="true" aria-label="Loading services" className="mt-8 space-y-10">
          {[0, 1, 2].map((i) => (
            <div key={i} className="grid gap-5 sm:grid-cols-[14rem_1fr]">
              <Skeleton className="h-44 w-44" />
              <div className="space-y-3">
                <Skeleton className="h-10 w-56" />
                <Skeleton className="h-5 w-full max-w-md" />
                <Skeleton className="h-9 w-full max-w-lg" />
              </div>
            </div>
          ))}
        </div>
      ) : categories.isError ? (
        <Notice
          className="mt-6"
          role="alert"
          title="The list of trades did not load"
          action={<Button onClick={() => categories.refetch()}>Try again</Button>}
        >
          Check your internet connection and try again.
        </Notice>
      ) : list.length === 0 ? (
        <Notice
          className="mt-6"
          trade="general-handyman"
          title="No trades are listed yet"
          action={
            <Button asChild>
              <Link href="/customer/jobs/new">Describe your job</Link>
            </Button>
          }
        >
          You can still tell us what needs doing.
        </Notice>
      ) : (
        <ul className="divide-y-2">
          {list.map((category, index) => {
            const query = skills[index];
            return (
              <li
                key={category.id}
                id={category.slug}
                className="grid scroll-mt-24 gap-x-10 gap-y-3 py-9 sm:grid-cols-[15rem_minmax(0,1fr)] sm:py-14"
              >
                <ToolArt
                  trade={category.slug}
                  priority={index === 0}
                  sizes="(min-width: 640px) 240px, 176px"
                  className={cn("h-44 w-44 sm:h-60 sm:w-60", index % 2 === 1 && "justify-self-end sm:justify-self-start")}
                />
                <div className="min-w-0">
                  <h2 className="font-display text-4xl sm:text-5xl">{category.name}</h2>
                  {category.description && (
                    <p className="mt-3 max-w-[56ch] text-lg text-muted-foreground">{category.description}</p>
                  )}
                  {query?.isPending ? (
                    <Skeleton className="mt-5 h-16 max-w-lg" />
                  ) : query?.isError ? (
                    <p role="alert" className="mt-5">
                      The list of tasks did not load.{" "}
                      <Button variant="link" onClick={() => query.refetch()}>
                        Try again
                      </Button>
                    </p>
                  ) : query?.data?.length ? (
                    <ul className="mt-5 grid max-w-2xl grid-cols-2 gap-x-4 text-[15px] sm:gap-x-8 sm:text-base">
                      {query.data.map((skill) => (
                        <li key={skill.id} className="border-b py-2.5 font-semibold">
                          {skill.name}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  <div className="mt-6 flex flex-wrap gap-2">
                    <Button asChild>
                      <Link href={`/customer/jobs/new?category=${category.slug}`}>
                        Post a job<span className="sr-only"> for {category.name}</span>
                      </Link>
                    </Button>
                    <Button asChild variant="outline">
                      <Link href={`/workers?category=${category.slug}`}>
                        See workers<span className="sr-only"> for {category.name}</span>
                      </Link>
                    </Button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
