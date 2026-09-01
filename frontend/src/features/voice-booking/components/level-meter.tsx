"use client";

import { useEffect, useRef, type RefObject } from "react";

const BARS = 32;

/** Loudness from the microphone, newest on the right. Nothing here is simulated. */
export function LevelMeter({ analyserRef }: { analyserRef: RefObject<AnalyserNode | null> }) {
  const bars = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const history = new Array<number>(BARS).fill(0);
    let samples = new Uint8Array(0);
    let frame = 0;
    let last = 0;

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (now - last < 60) return;
      last = now;
      const analyser = analyserRef.current;
      let level = 0;
      if (analyser) {
        if (samples.length !== analyser.fftSize) samples = new Uint8Array(analyser.fftSize);
        analyser.getByteTimeDomainData(samples);
        let sum = 0;
        for (const value of samples) sum += ((value - 128) / 128) ** 2;
        level = Math.min(1, Math.sqrt(sum / samples.length) * 4);
      }
      history.push(level);
      history.shift();
      bars.current.forEach((bar, i) => {
        if (bar) bar.style.transform = `scaleY(${Math.max(0.08, history[i] ?? 0)})`;
      });
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [analyserRef]);

  return (
    <div aria-hidden="true" className="flex h-20 w-full items-center justify-between gap-[3px]">
      {Array.from({ length: BARS }, (_, i) => (
        <span
          key={i}
          ref={(el) => {
            bars.current[i] = el;
          }}
          className="h-full flex-1 rounded-full bg-primary"
          style={{ transform: "scaleY(0.08)" }}
        />
      ))}
    </div>
  );
}
