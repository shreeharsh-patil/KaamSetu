"use client";

import { Lock, MapPin } from "@/components/icons";
import { Button } from "@/components/ui/button";

export interface JobLocationPreviewProps {
  locality: string;
  city: string;
  addressLine?: string;
  landmark?: string;
  pincode?: string;
  latitude: number;
  longitude: number;
  isAssigned: boolean;
  distanceKm?: number;
  className?: string;
}

export function JobLocationPreview({
  locality,
  city,
  addressLine,
  landmark,
  pincode,
  latitude,
  longitude,
  isAssigned,
  distanceKm,
  className = "",
}: JobLocationPreviewProps) {
  const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;

  return (
    <div className={`rounded-2xl bg-card p-5 ${className}`}>
      <h4 className="text-sm text-muted-foreground">{isAssigned ? "Address" : "Area"}</h4>
      {isAssigned ? (
        <>
          <p className="mt-1 text-lg font-bold">{addressLine || locality}</p>
          <p className="text-muted-foreground">
            {city} {pincode}
          </p>
          {landmark && <p className="text-muted-foreground">Landmark: {landmark}</p>}
          <Button asChild variant="secondary" className="mt-4 w-full">
            <a href={mapsUrl} target="_blank" rel="noopener noreferrer">
              <MapPin className="h-5 w-5" />
              Get directions
            </a>
          </Button>
        </>
      ) : (
        <>
          <p className="mt-1 text-lg font-bold">
            Around {locality}, {city}
          </p>
          {distanceKm !== undefined && (
            <p className="text-muted-foreground">
              About {distanceKm < 1 ? `${Math.round(distanceKm * 1000)} m` : `${distanceKm.toFixed(1)} km`} from your base
            </p>
          )}
          <p className="mt-3 flex gap-2 text-sm text-muted-foreground">
            <Lock className="h-4 w-4 shrink-0" />
            The exact address shows once the job is accepted.
          </p>
        </>
      )}
    </div>
  );
}
