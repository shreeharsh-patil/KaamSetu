"use client";

import { use, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { ToolArt } from "@/components/three/tool-art";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { jobsApi } from "@/features/jobs/api";
import { OFFER_KEYS, offersApi, type WorkerOffer } from "@/features/offers/api";
import { CountdownBar } from "@/features/offers/components/countdown-bar";
import { OfferOutcome } from "@/features/offers/components/offer-outcome";
import { timeLeft, useNow } from "@/features/offers/components/use-countdown";
import { errorMessage, formatKm, formatWhen, jobTrade } from "@/features/workers/components/format";
import { BackLink, Problem } from "@/features/workers/components/states";
import { useWords } from "@/features/workers/components/words";
import { ApiError } from "@/lib/api/errors";
import { QUERY_KEYS } from "@/lib/api/query-keys";
import { formatMoney } from "@/lib/money/format-money";
import { cn } from "@/lib/utils";

function OpenOffer({ offer }: { offer: WorkerOffer }) {
  const words = useWords();
  const router = useRouter();
  const queryClient = useQueryClient();
  const now = useNow();
  const left = timeLeft(offer.expiresAt, offer.createdAt, now);
  const [declining, setDeclining] = useState(false);
  const trade = jobTrade(offer.categorySlug || offer.category, offer.title);

  const accept = useMutation({
    mutationFn: () => jobsApi.acceptOffer(offer.id),
    onSuccess: ({ job }) => {
      navigator.vibrate?.([40, 60, 40]);
      queryClient.invalidateQueries({ queryKey: OFFER_KEYS.list });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.JOBS.all });
      toast.done("The job is yours");
      router.push(`/worker/jobs/${job.id}`);
    },
    onError: (error) => {
      // A 409 means it is gone; the refetch shows which way it went.
      if (error instanceof ApiError && error.status === 409) {
        queryClient.invalidateQueries({ queryKey: OFFER_KEYS.list });
        return;
      }
      toast.problem(errorMessage(error, "Could not accept the job. Try again."));
    },
  });

  const decline = useMutation({
    mutationFn: () => jobsApi.declineOffer(offer.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: OFFER_KEYS.list });
      toast.done("Offer declined");
      router.push("/worker/offers");
    },
    onError: (error) => {
      queryClient.invalidateQueries({ queryKey: OFFER_KEYS.list });
      toast.problem(errorMessage(error, "Could not decline. Try again."));
    },
  });

  if (accept.error instanceof ApiError && accept.error.status === 409) {
    const expired = /expired/i.test(accept.error.message) || left.expired;
    return (
      <OfferOutcome
        trade={trade}
        title={expired ? "This offer timed out" : "Someone else took this job"}
        detail={expired ? "The time to answer ran out. Stay online for the next one." : "Another worker accepted first. Stay online for the next one."}
      />
    );
  }
  if (left.expired && !accept.isPending && !accept.isSuccess) {
    return <OfferOutcome trade={trade} title="This offer timed out" detail="The time to answer ran out. Stay online for the next one." />;
  }

  return (
    <div className="mx-auto max-w-xl">
      <BackLink href="/worker/offers">All offers</BackLink>

      <div className="rounded-3xl bg-marigold p-5 text-ink sm:p-7">
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-lg font-bold">Answer within</p>
          <p role="timer" className={cn("font-display text-4xl tabular-nums", left.urgent && "rounded-full bg-rani px-4 py-1 text-white")}>
            {left.label}
          </p>
        </div>
        <CountdownBar fraction={left.fraction} urgent={left.urgent} tone="bg-ink" className="mt-3 h-3 bg-ink/15" />

        <div className="mt-5 flex items-end justify-between gap-2">
          <div className="min-w-0">
            <p className="font-semibold">{offer.estimatedAmount ? "You get about" : "Pay"}</p>
            <p className="font-display text-6xl tabular-nums sm:text-7xl">
              {offer.estimatedAmount ? formatMoney(offer.estimatedAmount) : <span className="text-4xl">To agree</span>}
            </p>
          </div>
          <ToolArt trade={trade} className="h-24 w-24 shrink-0 sm:h-32 sm:w-32" sizes="128px" priority />
        </div>
      </div>

      <h1 className="mt-6 text-3xl font-bold leading-tight tracking-tight">{offer.title}</h1>
      {offer.urgency === "EMERGENCY" && <p className="mt-2 inline-block rounded-full bg-rani px-3 py-1 text-sm font-bold text-white">Urgent, needed now</p>}

      <dl className="mt-4 divide-y divide-border border-y border-border">
        <div className="flex items-baseline justify-between gap-4 py-3">
          <dt className="text-muted-foreground">Where</dt>
          <dd className="text-right text-xl font-bold">
            {offer.approximateLocality}, {formatKm(offer.distanceKm)}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-4 py-3">
          <dt className="text-muted-foreground">When</dt>
          <dd className="text-right text-xl font-bold">{formatWhen(offer.preferredTime)}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-4 py-3">
          <dt className="text-muted-foreground">Trade</dt>
          <dd className="text-right text-xl font-bold">{offer.category}</dd>
        </div>
      </dl>
      {offer.description && <p className="mt-4 whitespace-pre-wrap text-lg">{offer.description}</p>}
      <p className="mt-3 text-sm text-muted-foreground">You see the full address and phone number after you accept.</p>

      <div className="sticky bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-20 -mx-4 mt-6 bg-background px-4 pb-2 pt-3 md:bottom-0">
        <Button className="h-[72px] w-full text-2xl font-extrabold" isLoading={accept.isPending} disabled={decline.isPending} onClick={() => accept.mutate()}>
          {words("accept")}
        </Button>
        <Button variant="ghost" className="mt-1 w-full text-muted-foreground" disabled={accept.isPending || decline.isPending} onClick={() => setDeclining(true)}>
          {words("decline")}
        </Button>
      </div>

      <ConfirmDialog
        open={declining}
        onOpenChange={setDeclining}
        title="Decline this job?"
        description="It will leave your offers and go to other workers."
        confirmText={words("decline")}
        cancelText="Keep it"
        variant="destructive"
        onConfirm={() => {
          setDeclining(false);
          decline.mutate();
        }}
      />
    </div>
  );
}

export default function WorkerOfferDetailPage({ params }: { params: Promise<{ offerId: string }> }) {
  const { offerId } = use(params);
  const offer = useQuery({ queryKey: OFFER_KEYS.detail(offerId), queryFn: () => offersApi.get(offerId) });

  if (offer.isLoading) {
    return (
      <div className="mx-auto max-w-xl space-y-4">
        <Skeleton className="h-60 rounded-3xl" />
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-40 rounded-2xl" />
      </div>
    );
  }
  if (offer.error || !offer.data) {
    return (
      <div className="mx-auto max-w-xl">
        <BackLink href="/worker/offers">All offers</BackLink>
        <Problem title="Could not open this offer" detail={errorMessage(offer.error, "It may have been removed.")} onRetry={() => offer.refetch()} />
      </div>
    );
  }

  const data = offer.data;
  const trade = jobTrade(data.categorySlug || data.category, data.title);
  switch (data.status) {
    case "ACCEPTED":
      return <OfferOutcome trade={trade} title="You took this job" detail={data.title} jobId={data.jobId} />;
    case "REJECTED":
      return <OfferOutcome trade={trade} title="You declined this job" detail={data.title} />;
    case "WITHDRAWN":
      return <OfferOutcome trade={trade} title="Someone else took this job" detail="Stay online for the next one." />;
    case "EXPIRED":
      return <OfferOutcome trade={trade} title="This offer timed out" detail="The time to answer ran out. Stay online for the next one." />;
    default:
      return <OpenOffer offer={data} />;
  }
}
