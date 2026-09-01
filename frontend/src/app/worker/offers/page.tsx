"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ToolArt } from "@/components/three/tool-art";
import { Stagger, StaggerItem } from "@/components/motion";
import { PageTitle } from "@/components/ui/panel";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { OFFER_KEYS, offersApi } from "@/features/offers/api";
import { OfferRow } from "@/features/offers/components/offer-row";
import { useNow } from "@/features/offers/components/use-countdown";
import { WORKER_KEYS, workersApi } from "@/features/workers/api";
import { errorMessage, jobTrade } from "@/features/workers/components/format";
import { Empty, Problem } from "@/features/workers/components/states";
import { useWords } from "@/features/workers/components/words";

function NoOffers() {
  const words = useWords();
  const queryClient = useQueryClient();
  const profile = useQuery({ queryKey: WORKER_KEYS.profile, queryFn: workersApi.me });
  const goOnline = useMutation({
    mutationFn: () => workersApi.updateAvailability("AVAILABLE"),
    onSuccess: (updated) => queryClient.setQueryData(WORKER_KEYS.profile, updated),
    onError: (error) => toast.problem(errorMessage(error, "Could not go online. Try again.")),
  });
  const away = profile.data && profile.data.availabilityStatus !== "AVAILABLE";

  return (
    <Empty
      art={<ToolArt trade={jobTrade("", profile.data?.skills[0]?.skillName ?? "")} className="h-32 w-32" sizes="128px" />}
      title={away ? "You're not getting offers" : "No offers right now"}
      detail={away ? "Go online and nearby jobs will come to you." : "Stay online. New offers appear here without refreshing."}
    >
      {away && (
        <Button size="lg" className="w-full sm:w-auto" isLoading={goOnline.isPending} onClick={() => goOnline.mutate()}>
          {words("goOnline")}
        </Button>
      )}
    </Empty>
  );
}

export default function WorkerOffersPage() {
  const now = useNow();
  const offers = useQuery({ queryKey: OFFER_KEYS.list, queryFn: offersApi.list, refetchInterval: 5000 });
  const waiting = (offers.data ?? [])
    .filter((o) => o.status === "PENDING" && new Date(o.expiresAt).getTime() > now)
    .sort((a, b) => new Date(a.expiresAt).getTime() - new Date(b.expiresAt).getTime());

  return (
    <div className="mx-auto max-w-5xl">
      <PageTitle title="Offers" note={waiting.length > 0 ? `${waiting.length} waiting for your answer` : undefined} />
      {offers.isLoading ? (
        <div className="grid gap-3 md:grid-cols-2">
          <Skeleton className="h-40 rounded-2xl" />
          <Skeleton className="h-40 rounded-2xl" />
        </div>
      ) : offers.error ? (
        <Problem title="Could not load offers" detail={errorMessage(offers.error, "Check your network.")} onRetry={() => offers.refetch()} />
      ) : waiting.length === 0 ? (
        <NoOffers />
      ) : (
        <Stagger className="grid gap-3 md:grid-cols-2">
          {waiting.map((offer) => (
            <StaggerItem key={offer.id}>
              <OfferRow offer={offer} now={now} />
            </StaggerItem>
          ))}
        </Stagger>
      )}
    </div>
  );
}
