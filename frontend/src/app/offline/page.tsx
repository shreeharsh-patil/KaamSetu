"use client";

import { StateScreen } from "@/components/feedback/state-screen";
import { Button } from "@/components/ui/button";

export default function OfflinePage() {
  return (
    <div className="flex flex-1 items-center">
      <StateScreen
        trade="electrician"
        title="You are offline"
        actions={
          <Button size="lg" onClick={() => window.location.reload()}>
            Try again
          </Button>
        }
      >
        <p>Check your mobile data or Wi-Fi. Booking, accepting work and sign-in codes all need a connection.</p>
      </StateScreen>
    </div>
  );
}
