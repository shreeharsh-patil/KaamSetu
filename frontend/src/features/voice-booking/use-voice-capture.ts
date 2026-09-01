"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { convertBlobToWav, PcmAudioRecorder } from "@/lib/audio/wav-encoder";
import { serverCanTranscribe, transcribe } from "./transcription";

export type VoiceState = "idle" | "requesting" | "recording" | "processing" | "review" | "error";

// The Web Speech API has no DOM types, hence the loose typing below.

interface Session {
  stream: MediaStream;
  context: AudioContext | null;
  pcm: PcmAudioRecorder | null;
  media: MediaRecorder | null;
  chunks: Blob[];
  recognition: any;
  live: string;
  language: string;
  timer: ReturnType<typeof setInterval>;
  active: boolean;
}

function startRecognition(session: Session, onText: (text: string) => void) {
  const Recognition = (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition;
  if (!Recognition) return;
  try {
    const recognition = new Recognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = session.language === "auto" ? navigator.language || "en-IN" : session.language;
    // Chrome ends recognition after a pause; carry the earlier text into the restart.
    let earlier = "";
    recognition.onresult = (event: any) => {
      let heard = "";
      for (let i = 0; i < event.results.length; i += 1) heard += `${event.results[i]?.[0]?.transcript ?? ""} `;
      session.live = `${earlier} ${heard}`.replace(/\s+/g, " ").trim();
      onText(session.live);
    };
    recognition.onerror = () => {};
    recognition.onend = () => {
      if (!session.active) return;
      earlier = session.live;
      try {
        recognition.start();
      } catch {
        // Already running.
      }
    };
    recognition.start();
    session.recognition = recognition;
  } catch {
    // Live preview is a bonus; recording carries on without it.
  }
}

function release(session: Session) {
  session.active = false;
  clearInterval(session.timer);
  try {
    session.recognition?.stop();
  } catch {
    // Not running.
  }
  session.stream.getTracks().forEach((track) => track.stop());
  if (session.context && session.context.state !== "closed") void session.context.close().catch(() => {});
}

async function finishAudio(session: Session): Promise<Blob | null> {
  if (session.pcm) return session.pcm.stop();
  const media = session.media;
  if (!media || media.state === "inactive") return null;
  await new Promise<void>((resolve) => {
    media.onstop = () => resolve();
    media.stop();
  });
  return session.chunks.length ? convertBlobToWav(new Blob(session.chunks, { type: media.mimeType })) : null;
}

const MIC_ERRORS: Record<string, string> = {
  NotAllowedError: "Microphone access is blocked. Allow it in your browser settings, or type instead.",
  NotFoundError: "No microphone was found. Plug one in, or type instead.",
};

/** Records speech, shows what it hears, and hands back text the person can correct. */
export function useVoiceCapture(maxSeconds: number) {
  const [state, setState] = useState<VoiceState>("idle");
  const [seconds, setSeconds] = useState(0);
  const [transcript, setTranscript] = useState("");
  const [liveText, setLiveText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sessionRef = useRef<Session | null>(null);
  // Bumped on every start, reset and unmount so late results are dropped.
  const runRef = useRef(0);

  const discard = useCallback(() => {
    runRef.current += 1;
    const session = sessionRef.current;
    sessionRef.current = null;
    analyserRef.current = null;
    if (!session) return;
    session.pcm?.stop();
    if (session.media && session.media.state !== "inactive") session.media.stop();
    release(session);
  }, []);

  useEffect(() => discard, [discard]);

  const stop = useCallback(async () => {
    const session = sessionRef.current;
    if (!session) return;
    sessionRef.current = null;
    const run = runRef.current;
    session.active = false;
    setState("processing");

    let text = "";
    try {
      const wav = await finishAudio(session);
      release(session);
      if (wav && wav.size > 500 && (await serverCanTranscribe())) {
        text = await transcribe(wav, session.language, session.live);
      }
    } catch {
      release(session);
    }
    if (run !== runRef.current) return;

    text ||= session.live;
    if (!text) {
      setError("We could not make out any words. Try again closer to the phone, or type instead.");
      setState("error");
      return;
    }
    setTranscript(text);
    setState("review");
  }, []);

  const start = useCallback(
    async (language: string) => {
      discard();
      const run = runRef.current;
      setError(null);
      setLiveText("");
      setTranscript("");
      setSeconds(0);

      if (!navigator.mediaDevices?.getUserMedia) {
        setError("This browser cannot record. Type instead.");
        setState("error");
        return;
      }
      setState("requesting");

      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (err) {
        if (run !== runRef.current) return;
        setError(MIC_ERRORS[(err as Error).name] ?? "The microphone could not start. Try again, or type instead.");
        setState("error");
        return;
      }
      if (run !== runRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      let context: AudioContext | null = null;
      try {
        context = new AudioContext();
        const analyser = context.createAnalyser();
        analyser.fftSize = 256;
        context.createMediaStreamSource(stream).connect(analyser);
        analyserRef.current = analyser;
      } catch {
        // No level meter on this browser.
      }

      let pcm: PcmAudioRecorder | null = null;
      let media: MediaRecorder | null = null;
      const chunks: Blob[] = [];
      try {
        pcm = new PcmAudioRecorder(16000);
        pcm.start(stream);
      } catch {
        pcm = null;
        media = new MediaRecorder(stream);
        media.ondataavailable = (e) => e.data.size > 0 && chunks.push(e.data);
        media.start(250);
      }

      const startedAt = Date.now();
      const session: Session = {
        stream,
        context,
        pcm,
        media,
        chunks,
        recognition: null,
        live: "",
        language,
        active: true,
        timer: setInterval(() => {
          const elapsed = Math.floor((Date.now() - startedAt) / 1000);
          setSeconds(Math.min(elapsed, maxSeconds));
          if (elapsed >= maxSeconds) void stop();
        }, 250),
      };
      sessionRef.current = session;
      startRecognition(session, setLiveText);
      setState("recording");
      void serverCanTranscribe();
    },
    [discard, maxSeconds, stop]
  );

  const reset = useCallback(() => {
    discard();
    setState("idle");
    setSeconds(0);
    setTranscript("");
    setLiveText("");
    setError(null);
  }, [discard]);

  const typeInstead = useCallback(() => {
    discard();
    setError(null);
    setState("review");
  }, [discard]);

  return { state, seconds, transcript, setTranscript, liveText, error, analyserRef, start, stop, reset, typeInstead };
}
