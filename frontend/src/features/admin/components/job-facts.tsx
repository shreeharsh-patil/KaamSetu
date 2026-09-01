"use client";

import { useQuery } from "@tanstack/react-query";
import { ToolArt } from "@/components/three/tool-art";
import { StatusBadge } from "@/components/shared/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/features/auth/use-auth";
import { formatMoney } from "@/lib/money/format-money";
import { adminApi } from "../api";
import { formatDateTime, sentence, shortId } from "../format";
import { Facts, SheetSection } from "./detail-sheet";

/** Everything the API holds about one job, fetched when a sheet needs it. */
export function JobFacts({ jobId, timeline = false }: { jobId: string; timeline?: boolean }) {
  const { user } = useAuth();
  const job = useQuery({ queryKey: ["admin", "job", jobId], queryFn: () => adminApi.getJob(jobId), retry: false });
  // Job history is open to administrators only; support accounts get a refusal.
  const events = useQuery({
    queryKey: ["admin", "job-events", jobId],
    queryFn: () => adminApi.getJobEvents(jobId),
    enabled: timeline && user?.role === "ADMIN",
    retry: false,
  });

  if (job.isLoading) {
    return (
      <div aria-busy="true" className="space-y-2">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-5 w-1/2" />
      </div>
    );
  }
  if (job.isError || !job.data) {
    return <p className="text-sm text-muted-foreground">Job {shortId(jobId)} could not be loaded.</p>;
  }

  const j = job.data;
  const address = j.address ? [j.address.line, j.address.city, j.address.pincode].filter(Boolean).join(", ") : null;

  return (
    <>
      <div className="flex items-center gap-3">
        <ToolArt trade={j.category?.slug || j.category?.name} className="h-16 w-16 shrink-0" />
        <div className="min-w-0">
          <p className="break-words font-semibold">{j.title}</p>
          <p className="text-sm text-muted-foreground">{j.category?.name}</p>
        </div>
      </div>
      {j.description && <p className="mt-3 whitespace-pre-wrap break-words">{j.description}</p>}
      <div className="mt-3">
        <Facts
          items={[
            ["Status", <StatusBadge key="s" status={j.status} />],
            ["Customer", [j.customer?.displayName, j.customer?.phoneNumber].filter(Boolean).join(", ")],
            ["Worker", j.assignedWorker ? [j.assignedWorker.displayName, j.assignedWorker.phoneNumber].filter(Boolean).join(", ") : "Nobody yet"],
            ["Address", address],
            ["Estimate", typeof j.estimatedPrice === "number" ? formatMoney(j.estimatedPrice) : null],
            ["Urgency", sentence(j.urgency)],
            ["Wanted", j.preferredTime ? formatDateTime(j.preferredTime) : null],
            ["Posted", formatDateTime(j.createdAt)],
          ]}
        />
      </div>
      {timeline && events.data && events.data.length > 0 && (
        <SheetSection title="History">
          <ol className="space-y-3 border-l-2 border-border pl-4">
            {events.data.map((event) => (
              <li key={event.id}>
                <p className="font-medium">{sentence(event.eventType)}</p>
                <p className="text-sm text-muted-foreground">
                  {formatDateTime(event.createdAt)} by {sentence(event.actorRole).toLowerCase()}
                  {event.reason ? `: ${sentence(event.reason)}` : ""}
                </p>
              </li>
            ))}
          </ol>
        </SheetSection>
      )}
    </>
  );
}
