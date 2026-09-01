"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { WORKER_KEYS, workersApi } from "../api";
import type { WorkerProfile } from "../types";
import { errorMessage } from "./format";
import { RadiusPicker } from "./radius-picker";

export function WorkArea({ profile }: { profile: WorkerProfile }) {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<number | null>(null);
  const value = draft ?? profile.serviceRadiusKm;
  const dirty = draft !== null && draft !== profile.serviceRadiusKm;

  const save = useMutation({
    mutationFn: () => workersApi.updateServiceRadius(value),
    onSuccess: (updated) => {
      queryClient.setQueryData(WORKER_KEYS.profile, updated);
      setDraft(null);
      toast.done("Work area saved");
    },
    onError: (error) => toast.problem(errorMessage(error, "Could not save the work area. Try again.")),
  });

  return (
    <section className="rounded-2xl bg-card p-5" aria-labelledby="work-area">
      <h2 id="work-area" className="text-2xl font-bold tracking-tight">
        Work area
      </h2>
      <p className="mb-4 text-muted-foreground">
        You get jobs up to this far from your saved location{profile.serviceArea?.city ? ` in ${profile.serviceArea.city}` : ""}.
      </p>
      <RadiusPicker value={value} onChange={setDraft} />
      {dirty && (
        <Button size="lg" className="mt-3 w-full" isLoading={save.isPending} onClick={() => save.mutate()}>
          Save {value} km
        </Button>
      )}
    </section>
  );
}
