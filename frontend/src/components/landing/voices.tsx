"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { Mic } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PHRASES = [
  { code: "en", name: "English", text: "My tap is leaking" },
  { code: "hi", name: "हिन्दी", text: "मेरा नल टपक रहा है" },
  { code: "mr", name: "मराठी", text: "माझा नळ गळतोय" },
  { code: "gu", name: "ગુજરાતી", text: "મારો નળ ટપકે છે" },
  { code: "ta", name: "தமிழ்", text: "என் குழாய் ஒழுகுகிறது" },
  { code: "te", name: "తెలుగు", text: "నా కుళాయి కారుతోంది" },
  { code: "bn", name: "বাংলা", text: "আমার কল থেকে জল পড়ছে" },
];

export function Voices() {
  const [index, setIndex] = useState(0);
  const [touched, setTouched] = useState(false);
  const section = useRef<HTMLElement>(null);
  const inView = useInView(section, { amount: 0.4 });
  const reduced = useReducedMotion();
  const phrase = PHRASES[index]!;

  // One pass through the languages, then it rests.
  useEffect(() => {
    if (touched || reduced || !inView || index === PHRASES.length - 1) return;
    const timer = setTimeout(() => setIndex((i) => i + 1), 1900);
    return () => clearTimeout(timer);
  }, [touched, reduced, inView, index]);

  return (
    <section ref={section} className="bg-rani text-white">
      <div className="mx-auto flex min-h-[92svh] max-w-[1560px] flex-col justify-between gap-10 px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Languages">
          {PHRASES.map((p, i) => (
            <button
              key={p.code}
              type="button"
              lang={p.code}
              aria-pressed={i === index}
              onClick={() => {
                setTouched(true);
                setIndex(i);
              }}
              className={cn(
                "min-h-touch rounded-full px-5 text-lg font-semibold transition-colors focus-visible:ring-white focus-visible:ring-offset-rani",
                i === index ? "bg-white text-rani" : "bg-white/15 hover:bg-white/25"
              )}
            >
              {p.name}
            </button>
          ))}
        </div>

        <div className="flex min-h-[3.2em] items-center text-[clamp(3rem,10.5vw,10.5rem)] leading-[1.12]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={phrase.code}
              lang={phrase.code}
              className={cn("font-extrabold", phrase.code === "en" && "font-display leading-[0.95]")}
              initial={{ opacity: 0, y: 40, rotate: 1.5 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              exit={{ opacity: 0, y: -30, transition: { duration: 0.14 } }}
            >
              {phrase.text}
            </motion.p>
          </AnimatePresence>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-6">
          <p className="max-w-[38ch] text-xl leading-snug sm:text-2xl">
            Say what broke, the way you would say it at home. We turn it into a booking, and you check it before it goes out.
          </p>
          <Button asChild size="lg" className="bg-white text-ink hover:bg-marigold">
            <Link href="/voice-ai">
              <Mic className="h-5 w-5" />
              Book by voice
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
