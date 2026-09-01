"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/components/ui/toast";
import { useAuth } from "@/features/auth/use-auth";
import { DIRECTORY_KEYS, directoryApi, type DirectoryWorker } from "@/features/workers/directory";
import { firstName } from "./format";

type Saved = { workers: DirectoryWorker[] };

/** What the save button needs to know about a worker. */
export type Saveable = Pick<DirectoryWorker, "id" | "displayName"> & Partial<DirectoryWorker>;

export function useSavedWorkers() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const isCustomer = user?.role === "CUSTOMER";

  const query = useQuery({
    queryKey: DIRECTORY_KEYS.saved,
    queryFn: () => directoryApi.saved(),
    enabled: isCustomer,
    staleTime: 60_000,
  });

  const savedIds = useMemo(() => new Set(query.data?.workers.map((w) => w.id) ?? []), [query.data]);

  const mutation = useMutation({
    mutationFn: ({ worker, save }: { worker: Saveable; save: boolean }): Promise<unknown> =>
      save ? directoryApi.save(worker.id) : directoryApi.unsave(worker.id),
    onMutate: async ({ worker, save }) => {
      await queryClient.cancelQueries({ queryKey: DIRECTORY_KEYS.saved });
      const previous = queryClient.getQueryData<Saved>(DIRECTORY_KEYS.saved);
      const others = (previous?.workers ?? []).filter((w) => w.id !== worker.id);
      queryClient.setQueryData<Saved>(DIRECTORY_KEYS.saved, {
        workers: save ? [worker as DirectoryWorker, ...others] : others,
      });
      return { previous };
    },
    onError: (_error, { worker, save }, context) => {
      queryClient.setQueryData(DIRECTORY_KEYS.saved, context?.previous);
      toast.problem(
        save
          ? `Could not save ${firstName(worker.displayName)}. Try again.`
          : `Could not remove ${firstName(worker.displayName)}. Try again.`
      );
    },
    onSuccess: (_data, { worker, save }) => {
      toast.done(
        save ? `${firstName(worker.displayName)} saved` : `${firstName(worker.displayName)} removed from saved`
      );
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: DIRECTORY_KEYS.saved }),
  });

  return {
    savedIds,
    saved: query,
    isCustomer,
    /** Only customers keep a list; guests get the button and are asked to sign in. */
    canSave: !isLoading && (!isAuthenticated || isCustomer),
    toggle(worker: Saveable) {
      if (!isAuthenticated) {
        const back = window.location.pathname + window.location.search;
        router.push(`/login?redirect=${encodeURIComponent(back)}`);
        return;
      }
      mutation.mutate({ worker, save: !savedIds.has(worker.id) });
    },
  };
}
