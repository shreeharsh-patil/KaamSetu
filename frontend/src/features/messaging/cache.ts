import type { InfiniteData, QueryClient } from "@tanstack/react-query";
import type { ApiMessage, MessagesPageResponse } from "./types";

export type MessagePages = InfiniteData<MessagesPageResponse, string | undefined>;

export const messagesKey = (conversationId: string) => ["messages", conversationId] as const;

export function hasMessage(client: QueryClient, conversationId: string, messageId: string) {
  return Boolean(
    client
      .getQueryData<MessagePages>(messagesKey(conversationId))
      ?.pages.some((page) => page.messages.some((m) => m.id === messageId))
  );
}

/** Puts a server message on the newest page, once. */
export function addMessage(client: QueryClient, conversationId: string, message: ApiMessage) {
  if (hasMessage(client, conversationId, message.id)) return;
  client.setQueryData<MessagePages>(messagesKey(conversationId), (data) => {
    const first = data?.pages[0];
    if (!data || !first) {
      return { pages: [{ messages: [message], nextCursor: null, hasMore: false }], pageParams: [undefined] };
    }
    return { ...data, pages: [{ ...first, messages: [message, ...first.messages] }, ...data.pages.slice(1)] };
  });
}

/** Marks everything the current user sent as read. */
export function markOwnRead(client: QueryClient, conversationId: string, userId: string, readAt: string) {
  client.setQueryData<MessagePages>(messagesKey(conversationId), (data) =>
    data && {
      ...data,
      pages: data.pages.map((page) => ({
        ...page,
        messages: page.messages.map((m) =>
          (m.senderId === userId || m.sender?.id === userId) && !m.readAt ? { ...m, readAt } : m
        ),
      })),
    }
  );
}
