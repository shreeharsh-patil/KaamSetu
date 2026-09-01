"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/use-auth";
import { ReportDialog } from "@/features/reports/report-dialog";
import { reviewsApi } from "@/features/reviews/api";
import { ReviewDialog } from "@/features/reviews/components/review-dialog";
import { ReviewsSection } from "@/features/reviews/components/reviews-section";
import { ApiError } from "@/lib/api/errors";
import { askHref, firstName } from "../format";
import { Notice } from "../notice";
import { useSavedWorkers } from "../use-saved-workers";
import { AskPanel, ProfileActions, StickyAsk } from "./ask-panel";
import { ProfileDetails } from "./profile-details";
import { ProfileHero } from "./profile-hero";

export function ProfileSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading profile" className="space-y-4">
      <div className="skeleton h-64 rounded-3xl" />
      <div className="skeleton h-28 rounded-3xl" />
      <div className="skeleton h-56 rounded-3xl" />
    </div>
  );
}

function Content({ workerId }: { workerId: string }) {
  const askedToReview = useSearchParams().get("reviewJob");
  const [reviewed, setReviewed] = useState(false);
  const reviewJobId = reviewed ? null : askedToReview;
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const saved = useSavedWorkers();
  const [reviewOpen, setReviewOpen] = useState(Boolean(reviewJobId));
  const [reportOpen, setReportOpen] = useState(false);

  const {
    data: worker,
    isPending,
    error,
    refetch,
  } = useQuery({
    queryKey: ["workers", "profile", workerId],
    queryFn: () => reviewsApi.getPublicWorkerProfile(workerId),
    retry: (count, err) => !(err instanceof ApiError && err.status >= 400 && err.status < 500) && count < 2,
  });

  if (isPending) return <ProfileSkeleton />;

  if (!worker) {
    const missing = error instanceof ApiError && [400, 404, 422].includes(error.status);
    return (
      <Notice
        role="alert"
        trade="general-handyman"
        title={missing ? "This profile is not here" : "The profile did not load"}
        action={
          <>
            {!missing && <Button onClick={() => refetch()}>Try again</Button>}
            <Button asChild variant={missing ? "default" : "outline"}>
              <Link href="/workers">Find another worker</Link>
            </Button>
          </>
        }
      >
        {missing
          ? "The worker may have left KaamSetu, or the link is wrong."
          : "Check your internet connection and try again."}
      </Notice>
    );
  }

  // A worker looking here may be looking at themselves: no saving, asking or reporting.
  const isWorker = user?.role === "WORKER";
  // Workers and staff cannot book, so they do not get the button.
  const canAsk = !user || user.role === "CUSTOMER";
  const ask = canAsk
    ? {
        href: askHref({ id: worker.id, displayName: worker.name, categorySlug: worker.category?.slug }),
        name: firstName(worker.name),
      }
    : null;

  const actions = (
    <ProfileActions
      worker={worker}
      saved={saved.savedIds.has(worker.id)}
      canSave={saved.canSave && !isWorker}
      onToggleSave={() =>
        saved.toggle({
          id: worker.id,
          displayName: worker.name,
          rating: worker.rating,
          skills: worker.skills.map((s) => s.name),
          languages: worker.languages,
          category: worker.category ? { id: "", ...worker.category } : null,
        })
      }
      onReport={
        !isWorker
          ? () =>
              isAuthenticated
                ? setReportOpen(true)
                : router.push(`/login?redirect=${encodeURIComponent(`/workers/${workerId}`)}`)
          : undefined
      }
    />
  );

  return (
    <>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <div className="min-w-0 space-y-6">
          <ProfileHero worker={worker} />
          {reviewJobId && !reviewOpen && (
            <Button variant="accent" className="w-full" onClick={() => setReviewOpen(true)}>
              Rate your job with {firstName(worker.name)}
            </Button>
          )}
          <ProfileDetails worker={worker} rateShownBelow={Boolean(ask)} />
          <ReviewsSection workerId={worker.id} name={firstName(worker.name)} rating={worker.rating} />
          <div className="lg:hidden">{actions}</div>
        </div>
        <aside className="hidden space-y-4 lg:sticky lg:top-24 lg:block">
          <AskPanel worker={worker} ask={ask} />
          {actions}
        </aside>
      </div>

      {ask && <StickyAsk worker={worker} ask={ask} />}

      {reviewJobId && (
        <ReviewDialog jobId={reviewJobId} workerName={worker.name} open={reviewOpen} onOpenChange={setReviewOpen} onPosted={() => setReviewed(true)} />
      )}
      <ReportDialog userId={worker.id} name={worker.name} open={reportOpen} onOpenChange={setReportOpen} />
    </>
  );
}

export function ProfileView({ workerId }: { workerId: string }) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-28 pt-2 sm:px-6 sm:pt-4 lg:pb-12">
      <Button asChild variant="ghost" size="sm" className="-ml-3 mb-2 h-11">
        <Link href="/workers">
          <ArrowLeft />
          All workers
        </Link>
      </Button>
      <Content workerId={workerId} />
    </div>
  );
}
