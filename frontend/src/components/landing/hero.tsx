"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Mic, Pause, Play } from "@/components/icons";
import { ToolArt, TRADES, type Trade } from "@/components/three/tool-art";
import { cn } from "@/lib/utils";
import { FIELDS } from "./fields";

const ToolStage = dynamic(() => import("@/components/three/tool-stage").then((m) => m.ToolStage), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center">
      <ToolArt trade="plumbing" priority sizes="640px" className="h-[76%] w-[76%]" />
    </div>
  ),
});

const TURN_MS = 4800;

export function Hero() {
  const [trade, setTrade] = useState<Trade>("plumbing");
  const [settled, setSettled] = useState<Trade>("plumbing");
  const [playing, setPlaying] = useState(true);
  const section = useRef<HTMLElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const inView = useInView(section, { amount: 0.4 });
  const reduced = useReducedMotion();
  const field = FIELDS[trade];
  const auto = playing && inView && !reduced;

  useEffect(() => {
    if (!auto) return;
    const timer = setTimeout(() => {
      setTrade((t) => TRADES[(TRADES.indexOf(t) + 1) % TRADES.length]!);
    }, TURN_MS);
    return () => clearTimeout(timer);
  }, [auto, trade]);

  // The header sits on this field, so it borrows the field's text colour.
  useEffect(() => {
    const root = document.documentElement.style;
    root.setProperty("--field-fg", field.foreground);
    root.setProperty("--field-nut", field.nut);
  }, [field.foreground, field.nut]);

  // Keep the chosen tool in sight on narrow screens without moving the page.
  useEffect(() => {
    const el = strip.current;
    const item = el?.querySelector<HTMLElement>(`[data-trade="${trade}"]`);
    if (el && item) el.scrollTo({ left: item.offsetLeft - el.clientWidth / 2 + item.clientWidth / 2, behavior: "smooth" });
  }, [trade]);

  const pick = useCallback((t: Trade) => {
    setPlaying(false);
    setTrade(t);
  }, []);

  return (
    <section
      ref={section}
      aria-label="Find a worker"
      className="relative -mt-[72px] flex h-[100svh] max-h-[1100px] min-h-[640px] flex-col overflow-hidden"
      style={{ backgroundColor: FIELDS[settled].background, color: field.foreground }}
    >
      {/* Paint floods out from behind the tool. */}
      <motion.div
        key={trade}
        aria-hidden
        className="absolute inset-0"
        style={{ backgroundColor: field.background }}
        initial={reduced || trade === settled ? false : { clipPath: "circle(0% at 72% 46%)" }}
        animate={{ clipPath: "circle(145% at 72% 46%)" }}
        transition={{ duration: 0.85, ease: [0.3, 0.7, 0.2, 1] }}
        onAnimationComplete={() => setSettled(trade)}
      />

      <div className="relative mx-auto flex w-full max-w-[1560px] flex-1 flex-col px-5 pt-[72px] sm:px-8 lg:px-12">
        <div className="absolute inset-x-0 top-[64px] z-10 h-[46%] lg:inset-x-auto lg:right-[-3%] lg:top-[60px] lg:h-[calc(100%-72px)] lg:w-[55%]">
          <ToolStage trade={trade} className="h-full" />
        </div>

        <div className="pointer-events-none relative z-20 mt-auto pb-5 lg:mb-auto lg:pb-0 lg:pt-4">
          <h1 className="font-display text-[16vw] sm:text-[clamp(3.6rem,min(10.2vw,21vh),11.5rem)] leading-[0.86]">
            <span className="sr-only">KaamSetu finds skilled local workers. </span>
            {field.problem.map((line, i) => (
              <span key={i} className="relative -mb-[0.08em] block overflow-hidden pb-[0.16em]">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={line}
                    className="inline-block whitespace-nowrap"
                    initial={{ y: "105%" }}
                    animate={{ y: 0 }}
                    exit={{ y: "-105%" }}
                    transition={{ type: "spring", stiffness: 170, damping: 24, delay: i * 0.06 }}
                  >
                    {line}
                  </motion.span>
                </AnimatePresence>
              </span>
            ))}
          </h1>
          <p className="mt-3 max-w-[30ch] text-lg leading-snug sm:text-xl lg:mt-5 lg:text-2xl">
            Tell us once. Skilled workers near you hear about it, and one comes over.
          </p>
          <div className="pointer-events-auto mt-5 flex flex-wrap items-center gap-2 sm:gap-3 lg:mt-7">
            <Button
              asChild
              size="lg"
              className={cn(
                "px-6 text-base sm:px-8 sm:text-lg",
                field.foreground === "#FFFFFF" ? "bg-white text-ink hover:bg-marigold" : "bg-ink text-white hover:bg-enamel"
              )}
            >
              <Link href={`/customer/jobs/new?category=${trade}`}>{field.cta}</Link>
            </Button>
            <Link
              href="/voice-ai"
              className="inline-flex h-14 items-center gap-2 rounded-full border-2 px-4 text-base font-semibold sm:px-6 sm:text-lg"
              style={{ borderColor: "color-mix(in srgb, currentColor 30%, transparent)" }}
            >
              <Mic className="h-5 w-5" />
              Say it instead
            </Link>
          </div>
        </div>
      </div>

      <div className="relative z-20 mx-auto flex w-full max-w-[1560px] items-center gap-2 pb-4 lg:px-8">
        <div
          ref={strip}
          role="group"
          aria-label="Choose a trade"
          className="scrollbar-hide relative flex min-w-0 flex-1 gap-1 overflow-x-auto px-4 lg:justify-between"
        >
          {TRADES.map((t) => {
            const on = t === trade;
            return (
              <button
                key={t}
                type="button"
                data-trade={t}
                aria-pressed={on}
                onClick={() => pick(t)}
                className="relative flex shrink-0 flex-col items-center rounded-2xl px-3 pb-2 pt-1 text-sm font-semibold focus-visible:ring-current focus-visible:ring-offset-0"
              >
                {on && (
                  <motion.span
                    layoutId="hero-trade"
                    className="absolute inset-0 rounded-2xl"
                    style={{ backgroundColor: "color-mix(in srgb, currentColor 13%, transparent)" }}
                  />
                )}
                <ToolArt
                  trade={t}
                  sizes="72px"
                  className={cn("relative h-14 w-14 transition-transform duration-300 ease-settle lg:h-16 lg:w-16", on && "-translate-y-1 scale-110")}
                />
                <span className="relative whitespace-nowrap">{FIELDS[t].label}</span>
              </button>
            );
          })}
        </div>
        {!reduced && (
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? "Stop changing trades" : "Keep changing trades"}
            className="mr-4 hidden h-11 w-11 shrink-0 items-center justify-center rounded-full focus-visible:ring-current sm:flex"
            style={{ backgroundColor: "color-mix(in srgb, currentColor 13%, transparent)" }}
          >
            {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
          </button>
        )}
      </div>
    </section>
  );
}
