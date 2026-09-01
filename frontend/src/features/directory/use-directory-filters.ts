"use client";

import { useCallback, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { DirectorySort } from "@/features/workers/directory";

export interface Coords {
  lat: number;
  lng: number;
}

export interface Filters {
  category: string;
  q: string;
  near: boolean;
  free: boolean;
  verified: boolean;
  saved: boolean;
  rating: number;
  sort: DirectorySort | "";
}

const SORTS: DirectorySort[] = ["nearest", "rating", "jobs", "rate"];
const COORDS_KEY = "kaamsetu_directory_coords";

function storedCoords(): Coords | null {
  if (typeof window === "undefined") return null;
  try {
    return JSON.parse(sessionStorage.getItem(COORDS_KEY) ?? "null") as Coords | null;
  } catch {
    return null;
  }
}

/**
 * Filters live in the URL so a search can be shared. The visitor's position never
 * goes in the URL: it stays in this tab, and a shared link does not ask for it.
 */
export function useDirectoryFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [coords, setCoords] = useState<Coords | null>(storedCoords);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  const sortParam = params.get("sort") as DirectorySort | null;
  const rating = Number(params.get("rating"));
  const filters: Filters = {
    category: params.get("category") ?? "",
    q: params.get("q") ?? "",
    near: params.get("near") === "1" && coords !== null,
    free: params.get("free") === "1",
    verified: params.get("verified") === "1",
    saved: params.get("saved") === "1",
    rating: rating >= 1 && rating <= 5 ? rating : 0,
    sort: sortParam && SORTS.includes(sortParam) ? sortParam : "",
  };

  const update = useCallback(
    (patch: Partial<Record<keyof Filters, string | number | boolean>>) => {
      // Read the live URL so two quick changes do not overwrite each other.
      const next = new URLSearchParams(window.location.search);
      for (const [key, value] of Object.entries(patch)) {
        if (value === "" || value === false || value === 0) next.delete(key);
        else next.set(key, value === true ? "1" : String(value));
      }
      const query = next.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [router, pathname]
  );

  const clear = () => router.replace(pathname, { scroll: false });

  /** Only ever called from a tap. */
  const findNearMe = useCallback(() => {
    setLocationError(null);
    if (coords) {
      update({ near: true, sort: "nearest" });
      return;
    }
    if (!navigator.geolocation) {
      setLocationError("This browser cannot share your location. Search by trade or name instead.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords: c }) => {
        // About 100 m is plenty for sorting by distance.
        const found = { lat: Math.round(c.latitude * 1000) / 1000, lng: Math.round(c.longitude * 1000) / 1000 };
        setCoords(found);
        try {
          sessionStorage.setItem(COORDS_KEY, JSON.stringify(found));
        } catch {
          // Private mode: keep it in memory only.
        }
        setLocating(false);
        update({ near: true, sort: "nearest" });
      },
      (error) => {
        setLocating(false);
        setLocationError(
          error.code === error.PERMISSION_DENIED
            ? "Location is turned off for this site. Allow it in your browser settings, or browse by trade."
            : "We could not find your location. Check that location is on, then try again."
        );
      },
      { timeout: 10_000, maximumAge: 5 * 60_000 }
    );
  }, [coords, update]);

  const stopNearMe = () => update({ near: false, sort: filters.sort === "nearest" ? "" : filters.sort });

  return {
    filters,
    coords,
    update,
    clear,
    findNearMe,
    stopNearMe,
    locating,
    locationError,
    dismissLocationError: () => setLocationError(null),
  };
}
