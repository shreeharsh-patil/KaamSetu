"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { SectionHead } from "@/components/ui/panel";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/features/auth/use-auth";
import { jobsApi } from "@/features/jobs/api";
import { JobRow, JobRowsSkeleton, bookAgainHref } from "@/features/jobs/components/job-row";
import { LoadError } from "@/features/jobs/components/load-error";
import { firstName, isActive } from "@/features/jobs/words";
import { ActiveJobPanel, byUrgency } from "@/features/customer/components/home/active-job-panel";
import { DraftResume } from "@/features/customer/components/home/draft-resume";
import { SideRail } from "@/features/customer/components/home/side-rail";
import { StartPanel, TradeStrip } from "@/features/customer/components/home/trade-choices";
import { useTranslation } from "@/lib/i18n/i18n-context";

export default function CustomerHomePage() {
  const { t } = useTranslation();
  const { user } = useAuth();

  const jobs = useQuery({
    queryKey: ["jobs", "list", { role: "customer" }],
    queryFn: jobsApi.getAllJobs,
    refetchInterval: 15000,
  });
  const categories = useQuery({ queryKey: ["service-categories"], queryFn: jobsApi.getCategories });

  const all = jobs.data ?? [];
  const active = all.filter((job) => isActive(job.status) && job.status !== "DRAFT").sort(byUrgency);
  const [now, ...others] = active;
  const recent = all.filter((job) => !active.includes(job)).slice(0, 5);

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_340px] xl:items-start">
      <div className="min-w-0 space-y-8">
        {jobs.isLoading ? (
          <Skeleton className="h-80 rounded-3xl" />
        ) : (
          <>
            {jobs.isError && <LoadError what="your jobs" onRetry={() => void jobs.refetch()} />}
            {now ? (
              <ActiveJobPanel job={now} />
            ) : (
              <StartPanel
                name={firstName(user?.fullName)}
                categories={categories.data}
                isLoading={categories.isLoading}
                isError={categories.isError}
                onRetry={() => void categories.refetch()}
              />
            )}
          </>
        )}

        {others.length > 0 && (
          <section aria-labelledby="also">
            <SectionHead id="also" title="Also in progress" />
            <ul>
              {others.map((job) => (
                <JobRow key={job.id} job={job} />
              ))}
            </ul>
          </section>
        )}

        <DraftResume />
        {now && <TradeStrip categories={categories.data} />}

        <section aria-labelledby="recent">
          <SectionHead id="recent" title={t("customer.myBookings", "Recent jobs")}>
            {all.length > 0 && (
              <Button asChild variant="link">
                <Link href="/customer/jobs">See all</Link>
              </Button>
            )}
          </SectionHead>
          {jobs.isLoading ? (
            <JobRowsSkeleton />
          ) : recent.length === 0 ? (
            <p className="rounded-2xl border-2 border-dashed border-border p-5 text-muted-foreground">
              Finished and cancelled jobs show up here, ready to book again.
            </p>
          ) : (
            <ul>
              {recent.map((job) => (
                <JobRow
                  key={job.id}
                  job={job}
                  action={
                    <Button asChild variant="outline" size="sm" className="hidden shrink-0 sm:inline-flex">
                      <Link href={bookAgainHref(job)}>Book again</Link>
                    </Button>
                  }
                />
              ))}
            </ul>
          )}
        </section>
      </div>

      <SideRail />
    </div>
  );
}
