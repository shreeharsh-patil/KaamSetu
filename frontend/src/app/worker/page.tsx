"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { CountUp, Stagger, StaggerItem } from "@/components/motion";
import { SectionHead } from "@/components/ui/panel";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatMoney } from "@/lib/money/format-money";
import { earningsApi } from "@/features/earnings/api";
import { EARNINGS_KEYS } from "@/features/earnings/keys";
import { WeeklyGoal } from "@/features/earnings/components/weekly-goal";
import { OFFER_KEYS, offersApi } from "@/features/offers/api";
import { OfferRow } from "@/features/offers/components/offer-row";
import { useNow } from "@/features/offers/components/use-countdown";
import { WORKER_KEYS, workersApi } from "@/features/workers/api";
import { CurrentJob } from "@/features/workers/components/current-job";
import { errorMessage, startOfDay } from "@/features/workers/components/format";
import { OnlineSwitch } from "@/features/workers/components/online-switch";
import { Empty, Problem, RowLink } from "@/features/workers/components/states";
import { currentJob } from "@/features/workers/components/use-advance-job";
import { useWords } from "@/features/workers/components/words";

const VERIFY_DETAIL = {
  VERIFIED: "You are verified",
  PENDING: "Being checked",
  REJECTED: "Needs another try",
  UNVERIFIED: "Send your ID to get verified",
} as const;

function OffersWaiting() {
  const now = useNow();
  const offers = useQuery({ queryKey: OFFER_KEYS.list, queryFn: offersApi.list, refetchInterval: 10000 });
  const waiting = (offers.data ?? []).filter((o) => o.status === "PENDING" && new Date(o.expiresAt).getTime() > now);

  return (
    <section>
      <SectionHead title="Offers waiting">
        {waiting.length > 0 && (
          <Link href="/worker/offers" className="min-h-touch py-2 font-semibold underline underline-offset-4">
            See all
          </Link>
        )}
      </SectionHead>
      {offers.isLoading ? (
        <Skeleton className="h-36 rounded-2xl" />
      ) : offers.error ? (
        <Problem title="Could not load offers" detail={errorMessage(offers.error, "Check your network.")} onRetry={() => offers.refetch()} />
      ) : waiting.length === 0 ? (
        <p className="border-y border-border py-5 text-muted-foreground">Nothing waiting. New offers show up here on their own.</p>
      ) : (
        <Stagger className="space-y-3">
          {waiting.slice(0, 3).map((offer) => (
            <StaggerItem key={offer.id}>
              <OfferRow offer={offer} now={now} />
            </StaggerItem>
          ))}
        </Stagger>
      )}
    </section>
  );
}

function Today() {
  const words = useWords();
  const today = useQuery({ queryKey: EARNINGS_KEYS.today, queryFn: () => earningsApi.getSummary(startOfDay(new Date())) });

  if (today.isLoading) return <Skeleton className="h-28 rounded-2xl" />;
  if (today.error) return <Problem title="Could not load today's earnings" onRetry={() => today.refetch()} />;
  const jobs = today.data?.jobsCompleted ?? 0;
  return (
    <Link href="/worker/earnings" className="block rounded-2xl bg-sky p-5 text-ink">
      <p className="text-lg font-semibold">{words("today")}</p>
      <p className="font-display text-5xl tabular-nums">
        <CountUp value={today.data?.netEarnings ?? 0} format={(n) => formatMoney(Math.round(n))} />
      </p>
      <p className="mt-1 font-medium">
        {jobs} {jobs === 1 ? "job" : "jobs"} done. See all earnings
      </p>
    </Link>
  );
}

export default function WorkerHomePage() {
  const profile = useQuery({ queryKey: WORKER_KEYS.profile, queryFn: workersApi.me });
  const jobs = useQuery({ queryKey: WORKER_KEYS.jobs, queryFn: workersApi.jobs, refetchInterval: 30000 });

  if (profile.isLoading) {
    return (
      <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[3fr_2fr]">
        <Skeleton className="h-64 rounded-3xl" />
        <Skeleton className="h-48 rounded-2xl" />
      </div>
    );
  }
  if (profile.error || !profile.data) {
    return <Problem title="Could not open your work home" detail={errorMessage(profile.error, "Check your network.")} onRetry={() => profile.refetch()} />;
  }
  if (!profile.data.onboardingComplete) {
    return (
      <Empty className="mx-auto max-w-xl" title="Finish your profile to get jobs" detail="Tell us your trade and where you work. It takes a few minutes.">
        <Button asChild size="lg">
          <Link href="/worker/onboarding">Finish my profile</Link>
        </Button>
      </Empty>
    );
  }

  const active = jobs.data && currentJob(jobs.data);
  const verification = profile.data.verificationStatus ?? "UNVERIFIED";

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="sr-only">Work home</h1>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start">
        <div className="min-w-0 space-y-6">
          <OnlineSwitch profile={profile.data} />
          {jobs.isLoading ? (
            <Skeleton className="h-56 rounded-3xl" />
          ) : jobs.error ? (
            <Problem title="Could not load your jobs" onRetry={() => jobs.refetch()} />
          ) : active ? (
            <CurrentJob job={active} />
          ) : null}
          <OffersWaiting />
        </div>
        <div className="min-w-0 space-y-4">
          <Today />
          <WeeklyGoal />
          <nav aria-label="More" className="divide-y divide-border border-y border-border">
            <RowLink href="/worker/schedule" title="My week" detail="Jobs by day and time" />
            <RowLink href="/worker/verification" title="Get verified" detail={VERIFY_DETAIL[verification]} />
            <RowLink href="/worker/profile" title="My profile" detail="Work area, rate, share" />
          </nav>
        </div>
      </div>
    </div>
  );
}
