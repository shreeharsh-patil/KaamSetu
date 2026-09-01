"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { messagingApi } from "./api";
import { useSocketConnected } from "./use-socket-connected";

const activity = (c: { lastMessageAt?: string | null; updatedAt: string }) =>
  new Date(c.lastMessageAt || c.updatedAt).getTime();

/** All conversations, most recent first. Polls only while the socket is down. */
export function useConversations() {
  const connected = useSocketConnected();
  const query = useQuery({
    queryKey: ["conversations"],
    queryFn: () => messagingApi.getConversations(),
    staleTime: 30_000,
    refetchInterval: connected ? false : 15_000,
  });
  const conversations = useMemo(
    () => [...(query.data ?? [])].sort((a, b) => activity(b) - activity(a)),
    [query.data]
  );
  return { ...query, conversations };
}
