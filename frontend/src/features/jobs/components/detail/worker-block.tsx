"use client";

import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bookmark, MessageSquare, Phone, ShieldCheck } from "@/components/icons";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { directoryApi, DIRECTORY_KEYS } from "@/features/workers/directory";
import { apiClient } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import type { Job } from "../../types";

export function WorkerBlock({ job }: { job: Job }) {
  const worker = job.worker!;
  const reachable = !["CANCELLED", "EXPIRED"].includes(job.status);

  return (
    <section aria-label="Your worker" className="rounded-2xl bg-card p-5">
      <div className="flex items-center gap-4">
        <Avatar className="h-16 w-16">
          <AvatarImage src={worker.avatarUrl} alt="" />
          <AvatarFallback className="text-xl">{worker.name.slice(0, 1).toUpperCase()}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-xl font-bold">{worker.name}</h2>
          <p className="text-sm text-muted-foreground">
            {worker.totalReviews > 0
              ? `Rated ${worker.rating.toFixed(1)} out of 5 from ${worker.totalReviews} ${worker.totalReviews === 1 ? "review" : "reviews"}`
              : "No reviews yet"}
          </p>
          {worker.isVerified && (
            <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-success">
              <ShieldCheck className="h-4 w-4" />
              Identity verified
            </p>
          )}
        </div>
      </div>

      {reachable && (
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button asChild className={worker.phone ? "" : "col-span-2"}>
            <Link href={`/messages/${job.id}`}>
              <MessageSquare className="h-5 w-5" />
              Chat
            </Link>
          </Button>
          {worker.phone && (
            <Button asChild variant="secondary">
              <a href={`tel:${worker.phone}`}>
                <Phone className="h-5 w-5" />
                Call
              </a>
            </Button>
          )}
        </div>
      )}

      <div className="mt-3 flex items-center justify-between gap-3">
        <Button asChild variant="link">
          <Link href={`/workers/${worker.id}`}>View profile</Link>
        </Button>
        <SaveWorkerButton workerUserId={worker.id} />
      </div>
    </section>
  );
}

/** Jobs know the worker's user id; the saved list is keyed by profile id. */
function SaveWorkerButton({ workerUserId }: { workerUserId: string }) {
  const queryClient = useQueryClient();
  const profile = useQuery({
    queryKey: ["workers", "profile-id", workerUserId],
    queryFn: () => apiClient.get<{ id: string }>(API_ENDPOINTS.WORKERS.PROFILE(workerUserId)),
    retry: false,
    staleTime: Infinity,
  });
  const saved = useQuery({ queryKey: DIRECTORY_KEYS.saved, queryFn: directoryApi.saved, retry: false });
  const profileId = profile.data?.id;
  const isSaved = Boolean(saved.data?.workers.some((w) => w.id === profileId));

  const toggle = useMutation({
    mutationFn: async () => {
      if (isSaved) await directoryApi.unsave(profileId!);
      else await directoryApi.save(profileId!);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: DIRECTORY_KEYS.saved });
      toast.done(isSaved ? "Removed from saved workers" : "Worker saved");
    },
    onError: () => toast.problem("Could not update saved workers. Try again."),
  });

  if (!profileId || !saved.data) return null;

  return (
    <Button variant={isSaved ? "accent" : "outline"} size="sm" aria-pressed={isSaved} isLoading={toggle.isPending} onClick={() => toggle.mutate()}>
      <Bookmark className="h-4 w-4" />
      {isSaved ? "Saved" : "Save worker"}
    </Button>
  );
}
