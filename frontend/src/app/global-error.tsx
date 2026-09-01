"use client";

import { useEffect } from "react";
import "@/styles/globals.css";

/** Replaces the whole document when the root layout itself fails, so it stands on its own. */
export default function GlobalFatalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Critical Root Layout Error:", error);
  }, [error]);

  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-background p-6 text-foreground">
        <main role="alert" className="w-full max-w-md">
          <h1 className="text-4xl font-bold tracking-tight">KaamSetu could not start</h1>
          <p className="mt-3 text-lg text-muted-foreground">Reload to try again.</p>
          {error.digest && <p className="mt-1 break-all text-sm text-muted-foreground">Reference {error.digest}</p>}
          <button
            type="button"
            onClick={reset}
            className="mt-6 h-12 rounded-full bg-primary px-6 font-bold text-primary-foreground"
          >
            Reload
          </button>
        </main>
      </body>
    </html>
  );
}
