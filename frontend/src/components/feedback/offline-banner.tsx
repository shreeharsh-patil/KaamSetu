"use client";

import { WifiOff } from "@/components/icons";
import { useNetwork } from "@/providers/network-provider";

export function OfflineBanner() {
  const { isOnline } = useNetwork();

  if (isOnline) return null;

  return (
    <p
      role="alert"
      className="sticky top-16 z-30 flex w-full items-center justify-center gap-2 bg-ink px-4 py-2.5 text-center text-sm font-semibold text-white"
    >
      <WifiOff className="h-4 w-4 shrink-0 text-marigold" />
      You are offline. Nothing can be sent until the connection is back.
    </p>
  );
}
