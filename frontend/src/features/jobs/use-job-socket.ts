"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { connectSocket, getSocket } from "@/lib/socket/socket-client";
import { QUERY_KEYS } from "@/lib/api/query-keys";

/** Joins the job's realtime room and refetches whatever depends on its state. */
export function useJobSocket(jobId: string) {
  const queryClient = useQueryClient();

  useEffect(() => {
    connectSocket();
    const socket = getSocket();

    const refresh = (data?: { jobId?: string }) => {
      if (data?.jobId && data.jobId !== jobId) return;
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.JOBS.DETAIL(jobId) });
      // matching-status, events and reviews all sit under ["jobs", jobId].
      void queryClient.invalidateQueries({ queryKey: ["jobs", jobId] });
    };

    socket.emit("join:job", { jobId });
    socket.on("job.status.changed", refresh);
    socket.on("job.accepted", refresh);

    return () => {
      socket.off("job.status.changed", refresh);
      socket.off("job.accepted", refresh);
      socket.emit("leave:job", { jobId });
    };
  }, [jobId, queryClient]);
}
