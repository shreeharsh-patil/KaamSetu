"use client";

import { useId, useState, type CSSProperties } from "react";
import Link from "next/link";
import { CountUp } from "@/components/motion";
import { Button } from "@/components/ui/button";
import { ToolArt } from "@/components/three/tool-art";

const rupees = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

function Dial({ label, value, shown, min, max, step, onChange }: { label: string; value: number; shown: string; min: number; max: number; step: number; onChange: (n: number) => void }) {
  const id = useId();
  const filled = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-lg">
          {label}
        </label>
        <output htmlFor={id} className="font-display text-3xl tabular-nums">
          {shown}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={shown}
        onChange={(e) => onChange(Number(e.target.value))}
        className="paint-range mt-1"
        style={{ "--fill": `${filled.toFixed(2)}%` } as CSSProperties}
      />
    </div>
  );
}

export function Earn() {
  const [perDay, setPerDay] = useState(3);
  const [price, setPrice] = useState(450);
  const [days, setDays] = useState(5);
  const monthly = (perDay * price * days * 52) / 12;

  return (
    <section id="workers" className="overflow-hidden bg-marigold text-ink">
      <div className="mx-auto grid max-w-[1560px] gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[1.15fr_1fr] lg:gap-20 lg:px-12 lg:py-28">
        <div className="relative">
          <h2 className="font-display text-[clamp(2.75rem,7vw,7rem)]">Good with your hands?</h2>
          <p className="mt-6 max-w-[36ch] text-xl leading-snug sm:text-2xl">
            Set your own rate and your own area. Jobs that fit come to your phone, and you take the ones you want.
          </p>
          <Button asChild size="lg" className="mt-8 bg-ink text-white hover:bg-enamel">
            <Link href="/signup?role=WORKER">Join as a worker</Link>
          </Button>
          <ToolArt trade="general-handyman" sizes="520px" className="-mb-10 mt-6 h-auto w-[min(30rem,86%)] lg:-mb-28 lg:-ml-10" />
        </div>

        <div className="flex flex-col justify-center gap-7">
          <p className="text-xl font-semibold">Work out your month</p>
          <Dial label="Jobs in a day" value={perDay} shown={String(perDay)} min={1} max={8} step={1} onChange={setPerDay} />
          <Dial label="What you charge for one" value={price} shown={rupees(price)} min={150} max={3000} step={50} onChange={setPrice} />
          <Dial label="Days you work in a week" value={days} shown={String(days)} min={1} max={7} step={1} onChange={setDays} />
          <div className="border-t-2 border-ink pt-5">
            <CountUp value={monthly} format={rupees} className="font-display block text-[clamp(3.25rem,8vw,7rem)] tabular-nums" />
            <p className="mt-3 max-w-[44ch] text-base">
              a month before your own costs. This is only your numbers multiplied out, not a promise of work.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
