"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/features/auth/use-auth";
import { connectSocket, getSocket } from "@/lib/socket/socket-client";
import { messagingApi } from "./api";
import { addMessage, hasMessage, markOwnRead, messagesKey, type MessagePages } from "./cache";
import { isMine } from "./format";
import { useSocketConnected } from "./use-socket-connected";
import type { ApiMessage, MessageAttachment, MessageType, MessageViewModel, MessagesPageResponse } from "./types";

export interface Outgoing {
  type: MessageType;
  content: string;
  attachment?: MessageAttachment;
}

/** Everything behind one conversation: loading, realtime, read receipts and sending. */
export function useChat(routeId: string, jobParam?: string) {
  const { user } = useAuth();
  const userId = user?.id;
  const client = useQueryClient();
  const connected = useSocketConnected();
  /** Messages on their way out, or that failed. */
  const [pending, setPending] = useState<MessageViewModel[]>([]);

  const resolved = useQuery({
    queryKey: ["conversation-resolve", jobParam ?? routeId],
    queryFn: async () => {
      if (jobParam) return messagingApi.resolveConversationForJob(jobParam);
      try {
        return (await messagingApi.getConversation(routeId)).id;
      } catch {
        // Job pages link here with a job id.
        return messagingApi.resolveConversationForJob(routeId);
      }
    },
    staleTime: 60_000,
  });
  const id = resolved.data;

  const summary = useQuery({
    queryKey: ["conversation-summary", id],
    queryFn: () => messagingApi.getConversation(id!),
    enabled: Boolean(id),
    staleTime: 30_000,
  });

  const messages = useInfiniteQuery<
    MessagesPageResponse,
    Error,
    MessagePages,
    ReturnType<typeof messagesKey>,
    string | undefined
  >({
    queryKey: messagesKey(id ?? ""),
    queryFn: ({ pageParam }) => messagingApi.getMessages(id!, pageParam, 20),
    initialPageParam: undefined,
    getNextPageParam: (last) => (last.hasMore && last.nextCursor ? last.nextCursor : undefined),
    enabled: Boolean(id),
    staleTime: 10_000,
    refetchInterval: connected ? false : 5_000,
  });

  useEffect(() => {
    if (!id) return;
    const socket = getSocket();
    connectSocket();

    const join = () => socket.emit("join:conversation", { conversationId: id });
    // The server forgets rooms on reconnect, and messages may have arrived meanwhile.
    const rejoin = () => {
      join();
      void client.invalidateQueries({ queryKey: messagesKey(id) });
    };

    const onMessage = ({ conversationId, message }: { conversationId: string; message?: ApiMessage }) => {
      if (conversationId !== id || !message) return;
      // The socket can beat the send response: retire the matching bubble, once.
      if (isMine(message, userId) && !hasMessage(client, id, message.id)) {
        setPending((queue) => {
          const index = queue.findIndex(
            (m) => m.deliveryStatus === "SENDING" && m.type === message.type && m.content === message.content
          );
          return index < 0 ? queue : queue.filter((_, i) => i !== index);
        });
      }
      addMessage(client, id, message);
    };

    const onRead = (receipt: { conversationId: string; readerId: string; readAt: string }) => {
      // My own "read" also comes back to me; it says nothing about the other side.
      if (receipt.conversationId !== id || !userId || receipt.readerId === userId) return;
      markOwnRead(client, id, userId, receipt.readAt);
    };

    join();
    socket.on("connect", rejoin);
    socket.on("message.created", onMessage);
    socket.on("message.read", onRead);
    return () => {
      socket.emit("leave:conversation", { conversationId: id });
      socket.off("connect", rejoin);
      socket.off("message.created", onMessage);
      socket.off("message.read", onRead);
    };
  }, [id, userId, client]);

  const list = useMemo(() => {
    const byId = new Map<string, MessageViewModel>();
    for (const m of messages.data?.pages.flatMap((p) => p.messages) ?? []) {
      byId.set(m.id, { ...m, deliveryStatus: m.readAt ? "READ" : "SENT" });
    }
    for (const m of pending) byId.set(m.id, m);
    return Array.from(byId.values()).sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));
  }, [messages.data, pending]);

  // Tell the server we have seen the newest thing they sent.
  const newestIncoming = [...list].reverse().find((m) => !isMine(m, userId))?.id;
  useEffect(() => {
    if (!id || !userId || !newestIncoming) return;
    messagingApi
      .markAsRead(id)
      .then(() => client.invalidateQueries({ queryKey: ["conversations"] }))
      .catch(() => {});
  }, [id, userId, newestIncoming, client]);

  const { mutate } = useMutation({
    mutationFn: ({ payload }: { tempId: string; payload: Outgoing }) => messagingApi.sendMessage(id!, payload),
    onSuccess: (message, { tempId }) => {
      addMessage(client, id!, message);
      setPending((queue) => queue.filter((m) => m.tempId !== tempId));
      void client.invalidateQueries({ queryKey: ["conversations"] });
    },
    onError: (_error, { tempId }) => {
      setPending((queue) => queue.map((m) => (m.tempId === tempId ? { ...m, deliveryStatus: "FAILED" } : m)));
    },
  });

  const send = useCallback(
    (payload: Outgoing) => {
      if (!id || !user) return;
      const tempId = `temp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setPending((queue) => [
        ...queue,
        {
          id: tempId,
          tempId,
          conversationId: id,
          senderId: user.id,
          sender: {
            id: user.id,
            displayName: user.fullName || "You",
            role: user.role,
            avatarUrl: user.profilePhotoUrl ?? null,
          },
          ...payload,
          readAt: null,
          createdAt: new Date().toISOString(),
          deliveryStatus: "SENDING",
          failedPayload: payload,
        },
      ]);
      mutate({ tempId, payload });
    },
    [id, user, mutate]
  );

  const retry = useCallback(
    (message: MessageViewModel) => {
      const { tempId, failedPayload } = message;
      if (!tempId || !failedPayload) return;
      setPending((queue) => queue.map((m) => (m.tempId === tempId ? { ...m, deliveryStatus: "SENDING" } : m)));
      mutate({ tempId, payload: failedPayload });
    },
    [mutate]
  );

  return {
    user,
    id,
    connected,
    summary: summary.data,
    list,
    loading: resolved.isLoading || messages.isLoading,
    failed: Boolean(resolved.error) || (Boolean(messages.error) && list.length === 0),
    reload: () => void (resolved.error ? resolved.refetch() : messages.refetch()),
    hasOlder: messages.hasNextPage,
    loadingOlder: messages.isFetchingNextPage,
    loadOlder: () => void messages.fetchNextPage(),
    send,
    retry,
  };
}
