"use client";

import { useState } from "react";
import { Check, Navigation } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCategories } from "../use-trade";
import { RadiusPicker } from "../radius-picker";
import { Choice, Question } from "./parts";
import type { StepProps } from "./step-props";

export function NameStep({ draft, update }: StepProps) {
  return (
    <Question title="What is your name?" hint="Customers see this.">
      <Input aria-label="Your name" autoComplete="name" maxLength={100} className="h-16 text-2xl" value={draft.displayName} onChange={(e) => update({ displayName: e.target.value })} />
    </Question>
  );
}

export function LocationStep({ draft, update }: StepProps) {
  const [locating, setLocating] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const detect = () => {
    if (!navigator.geolocation) return setProblem("This browser cannot share your location. Try Chrome on your phone.");
    setLocating(true);
    setProblem(null);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        update({ coordinates: [coords.longitude, coords.latitude] });
        setLocating(false);
      },
      () => {
        setProblem("Could not get your location. Allow location for this site and try again.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <Question title="Where do you start from?" hint="Stand at your home or workshop. Jobs near here come to you.">
      {draft.coordinates && (
        <p role="status" className="mb-3 flex items-center gap-2 rounded-2xl bg-sky p-4 text-lg font-bold text-ink">
          <Check className="h-6 w-6 shrink-0" />
          Location saved
        </p>
      )}
      <Button
        type="button"
        size="lg"
        variant={draft.coordinates ? "outline" : "default"}
        className="h-16 w-full"
        isLoading={locating}
        onClick={detect}
        leftIcon={<Navigation className="h-6 w-6" />}
      >
        {draft.coordinates ? "Update my location" : "Use my location"}
      </Button>
      {problem && (
        <p role="alert" className="mt-3 font-semibold text-destructive">
          {problem}
        </p>
      )}
    </Question>
  );
}

export function TownStep({ draft, update }: StepProps) {
  const area = draft.serviceArea;
  return (
    <Question title="Which town and PIN code?">
      <div className="space-y-4">
        <label className="block">
          <span className="mb-1 block font-semibold">Town or city</span>
          <Input autoComplete="address-level2" className="h-16 text-xl" value={area.city} onChange={(e) => update({ serviceArea: { ...area, city: e.target.value } })} />
        </label>
        <label className="block">
          <span className="mb-1 block font-semibold">PIN code</span>
          <Input
            inputMode="numeric"
            autoComplete="postal-code"
            maxLength={6}
            className="h-16 text-xl tabular-nums"
            value={area.pincode}
            onChange={(e) => update({ serviceArea: { ...area, pincode: e.target.value.replace(/\D/g, "") } })}
          />
        </label>
      </div>
    </Question>
  );
}

export function RadiusStep({ draft, update }: StepProps) {
  return (
    <Question title="How far will you travel?">
      <RadiusPicker value={draft.serviceRadiusKm} onChange={(serviceRadiusKm) => update({ serviceRadiusKm })} />
    </Question>
  );
}

export function RateStep({ draft, update }: StepProps) {
  return (
    <Question title="What do you charge for an hour?" hint="You can change this later.">
      <div className="flex items-center gap-2 border-b-4 border-primary pb-2">
        <span aria-hidden className="font-display text-6xl text-muted-foreground">₹</span>
        <input
          inputMode="numeric"
          aria-label="Rupees per hour"
          maxLength={6}
          value={draft.pricing.hourlyRate ?? ""}
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, "");
            update({ pricing: { ...draft.pricing, hourlyRate: digits ? Number(digits) : undefined } });
          }}
          className="w-full min-w-0 bg-transparent font-display text-6xl tabular-nums outline-none"
        />
      </div>
    </Question>
  );
}

export function BioStep({ draft, update }: StepProps) {
  return (
    <Question title="Anything customers should know?" hint="Optional. For example, the work you are best at.">
      <Textarea aria-label="About your work" rows={5} maxLength={1000} className="text-lg" value={draft.bio ?? ""} onChange={(e) => update({ bio: e.target.value })} />
    </Question>
  );
}

export function FinishStep({ draft, update }: StepProps) {
  const categories = useCategories();
  const rows: Array<[string, string]> = [
    ["Name", draft.displayName],
    ["Trade", categories.data?.find((c) => c.id === draft.primaryCategoryId)?.name ?? ""],
    ["Area", `${draft.serviceRadiusKm} km around ${draft.serviceArea.city}`],
    ["Rate", `₹${(draft.pricing.hourlyRate ?? 0).toLocaleString("en-IN")} an hour`],
  ];
  return (
    <Question title="Ready to start?">
      <dl className="divide-y divide-border border-y border-border">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-baseline justify-between gap-4 py-3">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="text-right text-lg font-bold">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-5 space-y-2">
        <Choice selected={draft.availabilityStatus === "AVAILABLE"} onClick={() => update({ availabilityStatus: "AVAILABLE" })} detail="Send me job offers now">
          Go online
        </Choice>
        <Choice selected={draft.availabilityStatus !== "AVAILABLE"} onClick={() => update({ availabilityStatus: "OFFLINE" })} detail="I'll switch on when I'm ready">
          Stay offline for now
        </Choice>
      </div>
    </Question>
  );
}
