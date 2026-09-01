"use client";

import { MapPin } from "@/components/icons";

export interface ServiceRadiusMapProps {
  radiusKm: number;
  onRadiusChange?: (km: number) => void;
  centerLocality?: string;
  className?: string;
}

const RADIUS_OPTIONS = [2, 5, 10, 15, 25];

/** A diagram of reach, not a map: the ring grows with the chosen distance. */
export function ServiceRadiusMap({
  radiusKm,
  onRadiusChange,
  centerLocality = "your base",
  className = "",
}: ServiceRadiusMapProps) {
  const size = 30 + (Math.min(radiusKm, 25) / 25) * 70;

  return (
    <div className={`space-y-4 ${className}`}>
      <div className="rounded-3xl bg-sky p-5 text-ink">
        <div aria-hidden className="relative mx-auto flex aspect-square w-44 items-center justify-center">
          <div
            className="flex items-center justify-center rounded-full border-2 border-ink bg-white/60 transition-transform duration-300"
            style={{ width: "100%", height: "100%", transform: `scale(${size / 100})` }}
          />
          <MapPin className="absolute h-8 w-8" />
        </div>
        <p className="mt-3 text-center font-bold">
          Up to {radiusKm} km from {centerLocality}
        </p>
      </div>

      {onRadiusChange && (
        <div role="radiogroup" aria-label="How far you will travel" className="grid grid-cols-5 gap-2">
          {RADIUS_OPTIONS.map((km) => (
            <button
              key={km}
              type="button"
              role="radio"
              aria-checked={radiusKm === km}
              onClick={() => onRadiusChange(km)}
              className={`min-h-11 rounded-full text-sm font-bold ${
                radiusKm === km ? "bg-primary text-primary-foreground" : "bg-secondary"
              }`}
            >
              {km} km
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
