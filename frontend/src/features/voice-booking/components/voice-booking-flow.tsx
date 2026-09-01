"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { VoiceRecorder, type VoiceRecorderProps } from "@/components/voice/voice-recorder";
import { Spinner } from "@/components/ui/spinner";
import { writeJobDraft } from "@/features/customer/draft-storage";
import { processVoiceBooking } from "../classification";
import { UnderstoodSummary, type Understood } from "./understood-summary";

/** Speak, check what was understood, carry it into the booking form. */
export function VoiceBookingFlow({
  onLeave,
  recorder,
}: {
  onLeave?: () => void;
  recorder?: Partial<Omit<VoiceRecorderProps, "onConfirmText">>;
}) {
  const router = useRouter();
  const [heard, setHeard] = useState<Understood | null>(null);
  const [working, setWorking] = useState(false);

  const understand = async (transcript: string) => {
    setWorking(true);
    try {
      const { resolved, draft } = await processVoiceBooking(transcript);
      setHeard({ transcript, resolved, draft });
    } catch {
      const draft = { source: "VOICE" as const, originalTranscript: transcript, description: transcript };
      writeJobDraft(draft);
      setHeard({ transcript, resolved: null, draft });
    } finally {
      setWorking(false);
    }
  };

  if (working) {
    return (
      <div role="status" className="flex w-full flex-col items-center gap-3 rounded-[28px] bg-card px-5 py-16 text-card-foreground">
        <Spinner />
        <p className="font-semibold">Working out which service you need</p>
      </div>
    );
  }

  if (heard) {
    return (
      <UnderstoodSummary
        heard={heard}
        onRestart={() => setHeard(null)}
        onContinue={() => {
          onLeave?.();
          router.push("/customer/jobs/new?source=voice");
        }}
      />
    );
  }

  return <VoiceRecorder confirmLabel="Continue" {...recorder} onConfirmText={(text) => void understand(text)} />;
}
