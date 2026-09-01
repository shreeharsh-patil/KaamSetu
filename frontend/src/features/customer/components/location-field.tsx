"use client";

import { Check } from "@/components/icons";
import { Select } from "@/components/ui/select";
import { CurrentLocationButton } from "@/components/maps/current-location-button";
import { GOA_TOWNS } from "../places";

/** The map point a worker is matched and navigates from: GPS, or a town as a fallback. */
export function LocationField({
  latitude,
  longitude,
  onChange,
}: {
  latitude?: number;
  longitude?: number;
  onChange: (point: { latitude: number; longitude: number }) => void;
}) {
  const hasPoint = latitude !== undefined && longitude !== undefined;
  const town = GOA_TOWNS.find((t) => t.coordinates[0] === longitude && t.coordinates[1] === latitude);

  return (
    <fieldset className="space-y-3">
      <legend className="mb-2 font-semibold">Map point</legend>
      <CurrentLocationButton onLocationFound={onChange} />
      <Select
        id="town"
        aria-label="Or choose the nearest town"
        value={town?.name ?? ""}
        onChange={(event) => {
          const picked = GOA_TOWNS.find((t) => t.name === event.target.value);
          if (picked) onChange({ longitude: picked.coordinates[0], latitude: picked.coordinates[1] });
        }}
      >
        <option value="">Or choose the nearest town</option>
        {GOA_TOWNS.map((t) => (
          <option key={t.name} value={t.name}>
            {t.name}
          </option>
        ))}
      </Select>
      <p aria-live="polite" className="flex items-start gap-2 text-sm">
        {hasPoint ? (
          <>
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
            <span>{town ? `Set to the centre of ${town.name}. The address above guides them to your door.` : "Map point set."}</span>
          </>
        ) : (
          <span className="text-muted-foreground">We need this to find people near you.</span>
        )}
      </p>
    </fieldset>
  );
}
