"use client";

import { useId, useState } from "react";
import { Mic, Square } from "@/components/icons";
import { Press, Swap } from "@/components/motion";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { LevelMeter } from "@/features/voice-booking/components/level-meter";
import { VOICE_LANGUAGES } from "@/features/voice-booking/languages";
import { useVoiceCapture } from "@/features/voice-booking/use-voice-capture";
import { cn } from "@/lib/utils";

export interface VoiceRecorderProps {
  onConfirmText: (extractedText: string) => void;
  title?: string;
  description?: string;
  placeholderPrompt?: string;
  maxDurationSec?: number;
  confirmLabel?: string;
  className?: string;
}

const clock = (secs: number) => `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`;
const textButton = "min-h-touch font-semibold underline decoration-accent decoration-2 underline-offset-4";

export function VoiceRecorder({
  onConfirmText,
  title = "Say what needs fixing",
  description = "Say what is wrong, where, and how soon.",
  placeholderPrompt = "For example: bathroom ka pipe leak ho raha hai, aaj plumber chahiye",
  maxDurationSec = 60,
  confirmLabel = "Use this",
  className,
}: VoiceRecorderProps) {
  const [language, setLanguage] = useState("auto");
  const voice = useVoiceCapture(maxDurationSec);
  const textId = useId();

  return (
    <section
      aria-label={title || "Voice recorder"}
      className={cn("w-full rounded-[28px] bg-card p-5 text-card-foreground sm:p-7", className)}
    >
      {title && <h2 className="text-2xl font-bold tracking-tight">{title}</h2>}
      {description && <p className="mt-1 text-muted-foreground">{description}</p>}
      <p aria-live="polite" className="sr-only">
        {voice.state === "recording" ? "Recording" : voice.state === "processing" ? "Writing out what you said" : ""}
      </p>

      <Swap id={voice.state === "requesting" ? "idle" : voice.state}>
        {(voice.state === "idle" || voice.state === "requesting") && (
          <div className="flex flex-col items-center pt-5">
            <Press>
              <button
                type="button"
                onClick={() => voice.start(language)}
                disabled={voice.state === "requesting"}
                aria-label="Start recording"
                className="flex h-28 w-28 items-center justify-center rounded-full bg-primary text-primary-foreground disabled:opacity-60"
              >
                {voice.state === "requesting" ? <Spinner /> : <Mic className="h-11 w-11" />}
              </button>
            </Press>
            <p className="mt-3 text-lg font-bold">
              {voice.state === "requesting" ? "Allow the microphone" : "Tap and speak"}
            </p>
            <div role="group" aria-label="Language" className="mt-5 flex flex-wrap justify-center gap-1.5">
              {VOICE_LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  aria-pressed={language === l.code}
                  onClick={() => setLanguage(l.code)}
                  className={cn(
                    "h-9 rounded-full border-2 px-3 text-sm font-semibold transition-colors",
                    language === l.code ? "border-primary bg-primary text-primary-foreground" : "border-foreground/10 hover:border-foreground/35"
                  )}
                >
                  {l.label}
                </button>
              ))}
            </div>
            <button type="button" onClick={voice.typeInstead} className={cn(textButton, "mt-3")}>
              Type it instead
            </button>
          </div>
        )}

        {voice.state === "recording" && (
          <div className="pt-5">
            <LevelMeter analyserRef={voice.analyserRef} />
            <p className="mt-2 text-center font-display text-3xl tabular-nums">{clock(voice.seconds)}</p>
            <p className={cn("mt-3 min-h-[3.5rem] text-center text-lg", !voice.liveText && "text-muted-foreground")}>
              {voice.liveText || "Listening"}
            </p>
            <Button type="button" size="lg" className="mt-3 w-full" leftIcon={<Square className="h-4 w-4" />} onClick={voice.stop}>
              Stop
            </Button>
          </div>
        )}

        {voice.state === "processing" && (
          <div className="flex flex-col items-center gap-3 py-12">
            <Spinner />
            <p className="font-semibold">Writing out what you said</p>
          </div>
        )}

        {voice.state === "review" && (
          <form
            className="pt-4"
            onSubmit={(e) => {
              e.preventDefault();
              const text = voice.transcript.trim();
              if (!text) return;
              onConfirmText(text);
              voice.reset();
            }}
          >
            <label htmlFor={textId} className="mb-1.5 block font-semibold">
              Check the words and fix anything wrong
            </label>
            <Textarea
              id={textId}
              rows={4}
              maxLength={2000}
              autoFocus
              value={voice.transcript}
              onChange={(e) => voice.setTranscript(e.target.value)}
              placeholder={placeholderPrompt}
              className="text-lg"
            />
            <div className="mt-3 flex flex-wrap gap-2">
              <Button type="submit" size="lg" className="flex-1" disabled={!voice.transcript.trim()}>
                {confirmLabel}
              </Button>
              <Button type="button" size="lg" variant="outline" onClick={voice.reset}>
                Record again
              </Button>
            </div>
          </form>
        )}

        {voice.state === "error" && (
          <div role="alert" className="pt-4">
            <p className="font-semibold text-destructive">{voice.error}</p>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
              <Button type="button" onClick={() => voice.start(language)}>
                Try again
              </Button>
              <button type="button" onClick={voice.typeInstead} className={textButton}>
                Type it instead
              </button>
            </div>
          </div>
        )}
      </Swap>
    </section>
  );
}
