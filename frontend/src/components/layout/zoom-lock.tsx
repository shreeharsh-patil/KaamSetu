"use client";

import { useEffect } from "react";

/**
 * Keeps the app at one scale, like an installed app.
 *
 * The viewport meta tag covers Android. iOS Safari ignores it, and desktop
 * browsers zoom with ctrl+wheel or ctrl with plus/minus, so those are stopped
 * here. Zooming from the browser's own menu cannot be blocked by a page.
 */
export function ZoomLock() {
  useEffect(() => {
    const stop = (e: Event) => e.preventDefault();
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) e.preventDefault();
    };
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && ["+", "-", "=", "_"].includes(e.key)) e.preventDefault();
    };
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 1) e.preventDefault();
    };

    const active = { passive: false } as const;
    window.addEventListener("wheel", onWheel, active);
    window.addEventListener("keydown", onKey);
    document.addEventListener("touchmove", onTouchMove, active);
    document.addEventListener("gesturestart", stop, active);
    document.addEventListener("gesturechange", stop, active);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("touchmove", onTouchMove);
      document.removeEventListener("gesturestart", stop);
      document.removeEventListener("gesturechange", stop);
    };
  }, []);

  return null;
}
