"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { motion } from "motion/react";
import { ChevronLeft } from "@/components/icons";
import { softSpring, Swap } from "@/components/motion";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/features/auth/use-auth";
import { workersApi } from "../api";
import { errorMessage } from "./format";
import { draftFromProfile, INITIAL_DRAFT, stepProblem, STEPS, STORAGE_KEY, toEnrollment, type Draft, type StepId } from "./onboarding/draft";
import { BioStep, FinishStep, LocationStep, NameStep, RadiusStep, RateStep, TownStep } from "./onboarding/place-steps";
import type { StepProps } from "./onboarding/step-props";
import { ExperienceStep, LanguagesStep, LevelStep, SkillsStep, TradeStep } from "./onboarding/trade-steps";

const VIEWS: Record<StepId, (props: StepProps) => React.ReactNode> = {
  name: NameStep,
  trade: TradeStep,
  skills: SkillsStep,
  experience: ExperienceStep,
  level: LevelStep,
  languages: LanguagesStep,
  location: LocationStep,
  town: TownStep,
  radius: RadiusStep,
  rate: RateStep,
  bio: BioStep,
  finish: FinishStep,
};

function readSaved(): { draft: Draft; index: number } | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "null");
    if (!saved) return null;
    // Older drafts were stored as the bare object.
    const draft = { ...INITIAL_DRAFT, ...(saved.draft ?? saved) } as Draft;
    return { draft, index: Math.min(STEPS.length - 1, Math.max(0, Number(saved.index) || 0)) };
  } catch {
    return null;
  }
}

export function OnboardingWizard() {
  const router = useRouter();
  const { user, refreshUser } = useAuth();
  const [draft, setDraft] = useState<Draft>(INITIAL_DRAFT);
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [ready, setReady] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const loaded = useRef(false);

  // Restore after mount so server and client render the same first frame.
  useEffect(() => {
    if (loaded.current || !user) return;
    loaded.current = true;
    const saved = readSaved();
    if (saved) {
      setDraft(saved.draft);
      setIndex(saved.index);
      setReady(true);
      return;
    }
    const start = (next: Draft) => {
      setDraft(next);
      setReady(true);
    };
    const fresh = { ...INITIAL_DRAFT, displayName: user.fullName?.startsWith("+") ? "" : (user.fullName ?? "") };
    if (user.role !== "WORKER") return start(fresh);
    workersApi.me().then(
      (profile) => start(profile.onboardingComplete ? draftFromProfile(profile) : fresh),
      () => start(fresh)
    );
  }, [user]);

  useEffect(() => {
    if (ready) sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ draft, index }));
  }, [draft, index, ready]);

  const enroll = useMutation({
    mutationFn: workersApi.enroll,
    onSuccess: async () => {
      sessionStorage.removeItem(STORAGE_KEY);
      await refreshUser();
      router.replace("/worker");
    },
  });

  const step = STEPS[index]!;
  const View = VIEWS[step];
  const last = index === STEPS.length - 1;

  const go = (to: number) => {
    setProblem(null);
    enroll.reset();
    setDirection(to > index ? 1 : -1);
    setIndex(Math.min(STEPS.length - 1, Math.max(0, to)));
    window.scrollTo({ top: 0 });
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!last) {
      const issue = stepProblem(step, draft);
      return issue ? setProblem(issue) : go(index + 1);
    }
    // A restored or edited draft may have a gap: send them back to it.
    const gap = STEPS.findIndex((id) => stepProblem(id, draft));
    if (gap >= 0) {
      go(gap);
      return setProblem(stepProblem(STEPS[gap]!, draft));
    }
    enroll.mutate(toEnrollment(draft));
  };

  if (!ready) {
    return (
      <div className="mx-auto max-w-xl space-y-4">
        <Skeleton className="h-3 rounded-full" />
        <Skeleton className="h-24 rounded-2xl" />
        <Skeleton className="h-48 rounded-2xl" />
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="mx-auto flex max-w-xl flex-col">
      <div className="flex items-center gap-3">
        <Button type="button" variant="ghost" size="icon" aria-label="Previous question" disabled={index === 0} onClick={() => go(index - 1)}>
          <ChevronLeft className="h-6 w-6" />
        </Button>
        <div role="progressbar" aria-label="Setup progress" aria-valuemin={1} aria-valuemax={STEPS.length} aria-valuenow={index + 1} className="h-3 flex-1 overflow-hidden rounded-full bg-foreground/10">
          <motion.div className="h-full w-full origin-left rounded-full bg-marigold" initial={false} animate={{ scaleX: (index + 1) / STEPS.length }} transition={softSpring} />
        </div>
        <span className="text-sm font-bold tabular-nums">
          {index + 1}/{STEPS.length}
        </span>
      </div>

      <Swap id={step} direction={direction} className="mt-6">
        <View
          draft={draft}
          update={(patch) => {
            setProblem(null);
            setDraft((value) => ({ ...value, ...patch }));
          }}
          next={() => go(index + 1)}
        />
      </Swap>

      <div className="sticky bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-20 -mx-4 mt-6 bg-background px-4 py-3 md:bottom-0">
        {(problem || enroll.error) && (
          <p role="alert" className="mb-2 font-semibold text-destructive">
            {problem ?? errorMessage(enroll.error, "Could not save your profile. Try again.")}
          </p>
        )}
        <Button type="submit" className="h-16 w-full text-xl font-extrabold" isLoading={enroll.isPending}>
          {last ? "Start working" : step === "bio" && !draft.bio?.trim() ? "Skip" : "Continue"}
        </Button>
      </div>
    </form>
  );
}
