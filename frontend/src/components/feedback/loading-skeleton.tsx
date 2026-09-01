import { Skeleton } from "@/components/ui/skeleton";
import { Container } from "@/components/layout/container";

export function LoadingSkeleton() {
  return (
    <div className="w-full py-8" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading</span>
      <Container>
        <Skeleton className="h-9 w-56" />
        <Skeleton className="mt-5 h-44 w-full rounded-[28px]" />
        <div className="mt-6 divide-y divide-border rounded-2xl bg-card px-5">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-4 py-4">
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-3 w-1/3" />
              </div>
              <Skeleton className="h-6 w-16 rounded-full" />
            </div>
          ))}
        </div>
      </Container>
    </div>
  );
}
