"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, X } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { VoiceRecorder } from "@/components/voice/voice-recorder";
import { Swap } from "@/components/motion";
import { useAuth } from "@/features/auth/use-auth";
import { jobsApi } from "@/features/jobs/api";
import { applyVoiceDraft, processVoiceBooking } from "@/features/voice-booking/classification";
import { cn } from "@/lib/utils";
import { writeJobDraft } from "../draft-storage";
import { BookingSummary } from "./wizard/booking-summary";
import { MovedContext } from "./wizard/question";
import { STEP_NAMES, furthestStep, isPlaceValid, isProblemValid, isTimeValid } from "./wizard/rules";
import { StepPhotos } from "./wizard/step-photos";
import { StepPlace } from "./wizard/step-place";
import { StepProblem } from "./wizard/step-problem";
import { StepReview } from "./wizard/step-review";
import { StepTime } from "./wizard/step-time";
import { StepTrade } from "./wizard/step-trade";
import { useBookingForm } from "./wizard/use-booking-form";
import { useJobPhotos } from "./wizard/use-job-photos";
import { usePublish } from "./wizard/use-publish";
import { WorkerAccountNotice } from "./wizard/worker-account-notice";

export function JobCreationWizard() {
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const booking = useBookingForm(user?.role === "CUSTOMER");
  const { form, patch, step, ready, preferred } = booking;
  const photos = useJobPhotos(form, booking.setForm);
  const { publish, isSubmitting, error } = usePublish(booking.savedAddresses);
  const skills = useQuery({
    queryKey: ["service-skills", form.categoryId],
    queryFn: () => jobsApi.getSkills(form.categoryId),
    enabled: Boolean(form.categoryId),
  });

  const [voice, setVoice] = useState(false);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);
  const [saveAs, setSaveAs] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);

  // "Book by voice" links open the recorder straight away, once.
  const openedVoice = useRef(false);
  useEffect(() => {
    if (!ready || openedVoice.current) return;
    openedVoice.current = true;
    if (searchParams.get("source") === "voice" && !form.description) setVoice(true);
  }, [ready, searchParams, form.description]);

  const previous = useRef<number | null>(null);
  const moved = useRef(false);
  if (ready) {
    if (previous.current !== null && previous.current !== step) moved.current = true;
  }
  const direction = previous.current !== null && step < previous.current ? -1 : 1;
  useEffect(() => {
    if (ready) previous.current = step;
    if (step === 6) setEditing(false);
  }, [ready, step]);

  if (user?.role === "WORKER") return <WorkerAccountNotice />;

  const category = booking.categories.data?.find((c) => c.id === form.categoryId);

  const heardVoice = async (text: string) => {
    const transcript = text.trim();
    if (!transcript) return;
    let next;
    try {
      const { draft } = await processVoiceBooking(transcript);
      next = applyVoiceDraft(form, draft);
      setVoiceNote("We filled this in from what you said. Please check it.");
    } catch {
      const fallback = { source: "VOICE" as const, originalTranscript: transcript, description: transcript };
      writeJobDraft(fallback);
      next = applyVoiceDraft(form, fallback);
      setVoiceNote("We kept what you said. Fill in the rest below.");
    }
    booking.setForm(next);
    setVoice(false);
    booking.goTo(furthestStep(next));
  };

  const pickTrade = (categoryId: string) => {
    if (categoryId !== form.categoryId) patch({ categoryId, requiredSkills: [] });
    booking.goTo(editing ? furthestStep({ ...form, categoryId }) : 2);
  };

  const edit = (target: number) => {
    setEditing(true);
    booking.goTo(target);
  };

  const advance = () => {
    if (step === 6) {
      void publish({ ...form, preferredWorkerId: preferred?.id }, saveAs);
      return;
    }
    booking.goTo(editing ? furthestStep(form) : step + 1);
  };

  const blocked: Record<number, string | false> = {
    1: !form.categoryId && "Choose a service to continue.",
    2: !isProblemValid(form) && "Describe the problem and give it a title of at least 5 letters.",
    4: !isPlaceValid(form) && "Fill in the address, a 6 digit PIN code and the map point.",
    5: !isTimeValid(form) && "Pick a day and time in the future.",
    6: photos.uploading && "Wait for your photos to finish uploading.",
  };
  const hint = blocked[step] || null;
  const label =
    step === 6
      ? preferred
        ? `Send to ${preferred.name.split(" ")[0]}`
        : "Send to nearby workers"
      : step === 3 && photos.photos.length === 0
        ? "Skip for now"
        : editing
          ? "Save and check"
          : "Continue";

  return (
    <div className="mx-auto max-w-5xl lg:grid lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start lg:gap-10">
      <div className="min-w-0">
        <div className="mb-6">
          <div className="flex items-center justify-between gap-3">
            {voice || step > 1 ? (
              <Button variant="secondary" size="icon" aria-label="Back" onClick={() => (voice ? setVoice(false) : booking.back())}>
                <ArrowLeft className="h-5 w-5" />
              </Button>
            ) : (
              <Button asChild variant="secondary" size="icon">
                <Link href="/customer" aria-label="Back to home">
                  <ArrowLeft className="h-5 w-5" />
                </Link>
              </Button>
            )}
            <p className="text-sm font-semibold" aria-live="polite">
              Step {step} of {STEP_NAMES.length}: {STEP_NAMES[step - 1]}
            </p>
            <Button asChild variant="ghost" size="icon">
              <Link href="/customer" aria-label="Close. Your draft is kept.">
                <X className="h-5 w-5" />
              </Link>
            </Button>
          </div>
          <div aria-hidden className="mt-3 grid grid-cols-6 gap-1.5">
            {STEP_NAMES.map((name, i) => (
              <span key={name} className="h-2 overflow-hidden rounded-full bg-foreground/10">
                <span
                  className={cn(
                    "block h-full w-full origin-left rounded-full bg-primary transition-transform duration-300",
                    i < step ? "scale-x-100" : "scale-x-0"
                  )}
                />
              </span>
            ))}
          </div>
        </div>

        {preferred && (
          <div className="mb-6 flex items-center gap-3 rounded-2xl bg-sky p-4 text-ink">
            <p className="min-w-0 flex-1">
              <span className="font-bold">{preferred.name}</span> will be asked first. If they cannot come, we ask others
              nearby.
            </p>
            <button type="button" onClick={booking.dropPreferred} className="min-h-touch shrink-0 text-sm font-bold underline underline-offset-4">
              Remove
            </button>
          </div>
        )}

        {voiceNote && !voice && (
          <p role="status" className="mb-5 rounded-xl border-2 border-primary p-3 text-sm font-semibold">
            {voiceNote}
          </p>
        )}

        {!ready ? (
          <div aria-busy="true" aria-label="Opening your booking" className="space-y-4">
            <Skeleton className="h-10 w-3/4" />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {Array.from({ length: 4 }, (_, i) => (
                <Skeleton key={i} className="h-40 rounded-2xl" />
              ))}
            </div>
          </div>
        ) : voice ? (
          <VoiceRecorder
            onConfirmText={heardVoice}
            title="Say what needs fixing"
            description="Speak in Hindi, Marathi, Konkani or English. Say what is wrong, where, and how soon."
            placeholderPrompt="For example: bathroom ka pipe leak ho raha hai, aaj plumber chahiye"
          />
        ) : (
          <MovedContext.Provider value={moved.current}>
            <Swap id={step} direction={direction}>
              {step === 1 && (
                <StepTrade
                  categories={booking.categories.data}
                  isLoading={booking.categories.isLoading}
                  isError={booking.categories.isError}
                  onRetry={() => void booking.categories.refetch()}
                  selected={form.categoryId}
                  onPick={pickTrade}
                  onVoice={() => setVoice(true)}
                />
              )}
              {step === 2 && <StepProblem form={form} skills={skills.data ?? []} patch={patch} onVoice={() => setVoice(true)} />}
              {step === 3 && <StepPhotos {...photos} />}
              {step === 4 && (
                <StepPlace
                  form={form}
                  patch={patch}
                  saved={booking.savedAddresses}
                  loading={booking.addressesLoading}
                  saveAs={saveAs}
                  onSaveAsChange={setSaveAs}
                />
              )}
              {step === 5 && <StepTime form={form} patch={patch} />}
              {step === 6 && (
                <StepReview form={form} category={category} photos={photos.photos} workerName={preferred?.name} onEdit={edit} />
              )}
            </Swap>
          </MovedContext.Provider>
        )}

        {ready && !voice && (step > 1 || Boolean(form.categoryId)) && (
          <div className="sticky bottom-0 z-20 -mx-4 mt-8 border-t border-border bg-background px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 sm:mx-0 sm:px-0">
            {error && step === 6 && (
              <p role="alert" className="mb-2 font-semibold text-destructive">
                {error}
              </p>
            )}
            {hint && <p className="mb-2 text-sm text-muted-foreground">{hint}</p>}
            <Button
              size="lg"
              variant={step === 6 ? "accent" : "default"}
              className="w-full sm:w-auto sm:min-w-64"
              disabled={Boolean(hint)}
              isLoading={isSubmitting}
              onClick={advance}
            >
              {isSubmitting ? "Sending" : label}
            </Button>
          </div>
        )}
      </div>

      {!voice && <BookingSummary form={form} category={category} step={step} />}
    </div>
  );
}
