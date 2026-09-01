"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { LogOut, Star, Verified } from "@/components/icons";
import { ToolArt } from "@/components/three/tool-art";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/features/auth/use-auth";
import { WORKER_KEYS, workersApi } from "@/features/workers/api";
import { EditProfileSheet } from "@/features/workers/components/edit-profile-sheet";
import { errorMessage } from "@/features/workers/components/format";
import { ShareProfile } from "@/features/workers/components/share-profile";
import { Empty, Problem, RowLink } from "@/features/workers/components/states";
import { useTrade } from "@/features/workers/components/use-trade";
import { WorkArea } from "@/features/workers/components/work-area";
import type { WorkerProfile } from "@/features/workers/types";
import { SUPPORTED_LOCALES } from "@/lib/i18n/types";
import { formatMoney } from "@/lib/money/format-money";

const languageName = (code: string) => SUPPORTED_LOCALES.find((l) => l.code === code)?.nativeName ?? code;

function Profile({ profile }: { profile: WorkerProfile }) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const { trade, name: tradeName } = useTrade(profile);
  const [editing, setEditing] = useState(false);
  const verified = profile.verificationStatus === "VERIFIED";

  const signOut = async () => {
    await logout();
    router.push("/");
  };

  return (
    <div className="mx-auto max-w-5xl">
      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        <div className="min-w-0 space-y-4">
          <header className="rounded-3xl bg-enamel p-5 text-white sm:p-7">
            <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <h1 className="font-display text-4xl break-words">{profile.displayName}</h1>
                <p className="mt-1 text-lg text-white/85">
                  {[tradeName, profile.serviceArea?.city].filter(Boolean).join(", ")}
                </p>
                {verified && (
                  <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-marigold px-3 py-1 font-bold text-ink">
                    <Verified weight="fill" className="h-5 w-5" />
                    Verified
                  </p>
                )}
              </div>
              <ToolArt trade={trade} className="h-28 w-28 shrink-0" sizes="112px" priority />
            </div>
            <dl className="mt-5 grid grid-cols-3 gap-2 border-t border-white/20 pt-4">
              <div>
                <dt className="text-sm text-white/80">Jobs done</dt>
                <dd className="font-display text-3xl tabular-nums">{profile.stats.completedJobs}</dd>
              </div>
              <div>
                <dt className="text-sm text-white/80">Rating</dt>
                <dd className="flex items-center gap-1 font-display text-3xl tabular-nums">
                  {profile.rating.count > 0 ? (
                    <>
                      {profile.rating.average.toFixed(1)}
                      <Star weight="fill" aria-label="stars" className="h-5 w-5 text-marigold" />
                    </>
                  ) : (
                    <span className="font-sans text-base font-semibold">None yet</span>
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-white/80">Per hour</dt>
                <dd className="font-display text-3xl tabular-nums">
                  {profile.pricing.hourlyRate ? formatMoney(profile.pricing.hourlyRate) : <span className="font-sans text-base font-semibold">Not set</span>}
                </dd>
              </div>
            </dl>
          </header>

          <ShareProfile profile={profile} trade={tradeName} />

          <section className="rounded-2xl bg-card p-5" aria-labelledby="about">
            <div className="flex items-center justify-between gap-3">
              <h2 id="about" className="text-2xl font-bold tracking-tight">
                About you
              </h2>
              <Button variant="outline" onClick={() => setEditing(true)}>
                Edit
              </Button>
            </div>
            <p className="mt-2 whitespace-pre-wrap text-lg">{profile.bio || <span className="text-muted-foreground">Add a few lines about your work.</span>}</p>
            {profile.skills.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-2" aria-label="Skills">
                {profile.skills.map((skill) => (
                  <li key={skill.skillId} className="rounded-full bg-secondary px-3 py-1.5 font-semibold">
                    {skill.skillName ?? "Skill"}
                    <span className="ml-1.5 font-normal text-muted-foreground">{skill.experienceYears} yr</span>
                  </li>
                ))}
              </ul>
            )}
            {profile.languages.length > 0 && (
              <p className="mt-4 text-muted-foreground">
                Speaks <span className="font-semibold text-foreground">{profile.languages.map(languageName).join(", ")}</span>
              </p>
            )}
          </section>
        </div>

        <div className="min-w-0 space-y-4">
          <WorkArea profile={profile} />
          <nav aria-label="More" className="divide-y divide-border border-y border-border">
            <RowLink href="/worker/verification" title="Get verified" detail={verified ? "You are verified" : "Send your documents"} />
            <RowLink href="/worker/schedule" title="My week" detail="Jobs by day and time" />
            <RowLink href="/worker/earnings" title="Earnings" detail="Money in, money out" />
            <RowLink href="/worker/onboarding" title="Change trade or location" detail="Goes through the setup questions again" />
          </nav>
          {user && (
            <div className="pt-2">
              <p className="text-muted-foreground">
                Signed in as <span className="font-semibold tabular-nums text-foreground">{user.phoneNumber}</span>
              </p>
              <Button variant="outline" className="mt-3 w-full text-destructive" onClick={signOut} leftIcon={<LogOut className="h-5 w-5" />}>
                Sign out
              </Button>
            </div>
          )}
        </div>
      </div>
      <EditProfileSheet profile={profile} open={editing} onOpenChange={setEditing} />
    </div>
  );
}

export default function WorkerProfilePage() {
  const profile = useQuery({ queryKey: WORKER_KEYS.profile, queryFn: workersApi.me });

  if (profile.isLoading) {
    return (
      <div className="mx-auto max-w-5xl space-y-4">
        <Skeleton className="h-64 rounded-3xl" />
        <Skeleton className="h-14 rounded-full" />
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    );
  }
  if (!profile.data) {
    return <Problem title="Could not load your profile" detail={errorMessage(profile.error, "Check your network.")} onRetry={() => profile.refetch()} />;
  }
  if (!profile.data.onboardingComplete) {
    return (
      <Empty className="mx-auto max-w-xl" title="Finish your profile" detail="Tell us your trade and where you work.">
        <Button asChild size="lg">
          <Link href="/worker/onboarding">Finish my profile</Link>
        </Button>
      </Empty>
    );
  }
  return <Profile profile={profile.data} />;
}
