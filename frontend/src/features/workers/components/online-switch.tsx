"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "motion/react";
import { ArrowLeft, ArrowRight } from "@/components/icons";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { WORKER_KEYS, workersApi } from "../api";
import type { WorkerAvailability, WorkerProfile } from "../types";
import { errorMessage } from "./format";
import { useWords } from "./words";

/** The main control of the app: one big switch between getting offers and not. */
export function OnlineSwitch({ profile }: { profile: WorkerProfile }) {
  const words = useWords();
  const queryClient = useQueryClient();
  const change = useMutation({
    mutationFn: workersApi.updateAvailability,
    onSuccess: (updated) => {
      queryClient.setQueryData(WORKER_KEYS.profile, updated);
    },
    onError: (error) => toast.problem(errorMessage(error, "Could not change your status. Check your network.")),
  });

  // Move the knob at once; fall back to the saved value if the request fails.
  const status: WorkerAvailability = (change.isPending && change.variables) || profile.availabilityStatus;
  const online = status === "AVAILABLE";

  const set = (next: WorkerAvailability) => {
    navigator.vibrate?.(30);
    change.mutate(next);
  };

  return (
    <section
      aria-label="Your status"
      className={cn("rounded-3xl p-5 transition-colors duration-300 sm:p-7", online ? "bg-marigold text-ink" : "bg-card text-card-foreground")}
    >
      <p className="font-display text-4xl sm:text-5xl" aria-live="polite">
        {words(online ? "online" : status === "BUSY" ? "busy" : "offline")}
      </p>
      <p className={cn("mt-1 text-lg font-medium", online ? "text-ink" : "text-muted-foreground")}>
        {online ? `Offers within ${profile.serviceRadiusKm} km will reach you.` : "No new offers while you're away."}
      </p>

      <button
        type="button"
        role="switch"
        aria-checked={online}
        aria-label="Receive job offers"
        disabled={change.isPending}
        onClick={() => set(online ? "OFFLINE" : "AVAILABLE")}
        className={cn(
          "relative mt-6 flex h-24 w-full items-center rounded-full p-2 transition-colors duration-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring focus-visible:ring-offset-2",
          online ? "justify-end bg-ink text-white" : "justify-start bg-enamel text-white"
        )}
      >
        <span className={cn("absolute inset-0 flex items-center justify-center text-2xl font-extrabold", online ? "pr-16" : "pl-16")}>
          {words(online ? "goOffline" : "goOnline")}
        </span>
        <motion.span
          layout
          transition={{ type: "spring", stiffness: 500, damping: 32 }}
          className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-marigold text-ink"
        >
          {online ? <ArrowLeft className="h-9 w-9" /> : <ArrowRight className="h-9 w-9" />}
        </motion.span>
      </button>

      {online && (
        <button type="button" disabled={change.isPending} onClick={() => set("BUSY")} className="mt-3 min-h-touch w-full rounded-full font-semibold underline underline-offset-4">
          I&apos;m busy for a while
        </button>
      )}
    </section>
  );
}
