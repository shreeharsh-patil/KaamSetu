"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { CurrentLocationButton } from "./current-location-button";

export interface LocationPickerProps {
  initialLatitude?: number;
  initialLongitude?: number;
  onLocationChange: (location: { latitude: number; longitude: number; locality?: string }) => void;
  className?: string;
}

export function LocationPicker({
  initialLatitude = 15.4909,
  initialLongitude = 73.8278,
  onLocationChange,
  className = "",
}: LocationPickerProps) {
  const [point, setPoint] = useState({ latitude: initialLatitude, longitude: initialLongitude });
  const [found, setFound] = useState(false);
  const [locality, setLocality] = useState("");

  return (
    <div className={`space-y-4 ${className}`}>
      <CurrentLocationButton
        onLocationFound={({ latitude, longitude }) => {
          setPoint({ latitude, longitude });
          setFound(true);
          onLocationChange({ latitude, longitude, locality: locality || undefined });
        }}
      />
      <label htmlFor="location-locality" className="block text-sm font-semibold">
        Area or landmark
      </label>
      <Input
        id="location-locality"
        placeholder="Miramar, near the circle"
        value={locality}
        onChange={(e) => {
          setLocality(e.target.value);
          onLocationChange({ ...point, locality: e.target.value });
        }}
      />
      {found && (
        <p role="status" className="text-sm font-semibold text-success">
          Location set from your device.
        </p>
      )}
    </div>
  );
}
