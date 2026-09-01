"use client";

import { useEffect } from "react";
import { StateScreen } from "@/components/feedback/state-screen";
import { Button } from "@/components/ui/button";

export default function GlobalErrorRoute({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("App Route Error caught:", error);
  }, [error]);

  return (
    <div className="flex flex-1 items-center">
      <StateScreen alert trade="plumbing" title="Something broke on our side" actions={<Button onClick={reset}>Try again</Button>}>
        <p>Nothing you did. Trying again usually fixes it.</p>
        {error.digest && <p className="mt-1 break-all text-sm">Reference {error.digest}</p>}
      </StateScreen>
    </div>
  );
}
