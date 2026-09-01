import { Button } from "@/components/ui/button";

/** What failed and a way to try it again. */
export function LoadError({ what, onRetry }: { what: string; onRetry: () => void }) {
  return (
    <div role="alert" className="rounded-2xl border-2 border-destructive/40 p-5">
      <p className="text-lg font-bold">We could not load {what}</p>
      <p className="mt-1 text-sm text-muted-foreground">Check your internet connection, then try again.</p>
      <Button variant="secondary" size="sm" className="mt-4" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}
