"use client";

import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { PageTitle } from "@/components/ui/panel";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { SavedWorkerRow } from "@/features/customer/components/saved-worker-row";
import { LoadError } from "@/features/jobs/components/load-error";
import { directoryApi, DIRECTORY_KEYS, type DirectoryWorker } from "@/features/workers/directory";

export default function SavedWorkersPage() {
  const queryClient = useQueryClient();
  const saved = useQuery({ queryKey: DIRECTORY_KEYS.saved, queryFn: directoryApi.saved });
  const refresh = () => queryClient.invalidateQueries({ queryKey: DIRECTORY_KEYS.saved });

  const remove = useMutation({
    mutationFn: (worker: DirectoryWorker) => directoryApi.unsave(worker.id),
    onSuccess: (_, worker) => {
      void refresh();
      toast.done(`${worker.displayName} removed`, {
        label: "Undo",
        onClick: () =>
          void directoryApi.save(worker.id).then(refresh, () => toast.problem("Could not undo. Save them again later.")),
      });
    },
    onError: () => toast.problem("Could not remove them. Try again."),
  });

  const workers = saved.data?.workers ?? [];

  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle title="Saved workers" note="The people you would call again." />
      {saved.isLoading ? (
        <div className="space-y-3" aria-busy="true" aria-label="Loading saved workers">
          <Skeleton className="h-40 rounded-2xl" />
          <Skeleton className="h-40 rounded-2xl" />
        </div>
      ) : saved.isError ? (
        <LoadError what="your saved workers" onRetry={() => void saved.refetch()} />
      ) : workers.length === 0 ? (
        <div className="rounded-3xl bg-marigold p-8 text-ink">
          <p className="font-display text-3xl">Nobody saved yet</p>
          <p className="mt-2 max-w-[42ch]">
            Did someone do good work? Open that job and tap Save worker. They will be here next time.
          </p>
          <Button asChild className="mt-5 bg-ink text-white hover:bg-ink/85">
            <Link href="/customer/jobs">See my jobs</Link>
          </Button>
        </div>
      ) : (
        <ul className="space-y-3">
          <AnimatePresence initial={false}>
            {workers.map((worker) => (
              <motion.li key={worker.id} layout exit={{ opacity: 0, x: -40 }}>
                <SavedWorkerRow worker={worker} onRemove={() => remove.mutate(worker)} />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}
