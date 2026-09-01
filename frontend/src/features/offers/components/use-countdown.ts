"use client";

import { useEffect, useState } from "react";

/** Ticks once a second while mounted. */
export function useNow(): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

export function timeLeft(expiresAt: string, createdAt: string, now: number) {
  const total = Math.max(1, new Date(expiresAt).getTime() - new Date(createdAt).getTime());
  const ms = Math.max(0, new Date(expiresAt).getTime() - now);
  const seconds = Math.ceil(ms / 1000);
  const label =
    seconds >= 3600
      ? `${Math.floor(seconds / 3600)} h ${Math.floor((seconds % 3600) / 60)} min`
      : `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  return { expired: ms <= 0, urgent: ms > 0 && seconds <= 60, fraction: Math.min(1, ms / total), label };
}
