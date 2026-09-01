"use client";

import { useState } from "react";
import { Crosshair } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface CurrentLocationButtonProps {
  onLocationFound: (coords: { latitude: number; longitude: number }) => void;
  className?: string;
}

export function CurrentLocationButton({ onLocationFound, className }: CurrentLocationButtonProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDetect = () => {
    if (typeof window === "undefined" || !navigator.geolocation) {
      setError("This browser cannot share your location.");
      return;
    }

    setLoading(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLoading(false);
        onLocationFound({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
      },
      (err) => {
        setLoading(false);
        setError(
          err.code === err.PERMISSION_DENIED
            ? "Location is blocked. Allow it in your browser settings, or choose your town below."
            : "We could not find your location. Try again, or choose your town below."
        );
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  return (
    <div className="w-full space-y-1.5">
      <Button
        type="button"
        variant="outline"
        onClick={handleDetect}
        isLoading={loading}
        leftIcon={<Crosshair className="h-5 w-5" />}
        className={cn("w-full", className)}
      >
        {loading ? "Finding you" : "Use my current location"}
      </Button>
      {error && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
