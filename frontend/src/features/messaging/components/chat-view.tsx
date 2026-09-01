"use client";

import { useChat } from "../use-chat";
import { useConversations } from "../use-conversations";
import { ChatHeader } from "./chat-header";
import { Composer } from "./composer";
import { ConversationList } from "./conversation-list";
import { MessageFeed } from "./message-feed";

export function ChatView({ routeId, jobParam }: { routeId: string; jobParam?: string }) {
  const chat = useChat(routeId, jobParam);
  const { conversations } = useConversations();

  return (
    // Phones get the whole screen, above the dashboard bar. From md up it fills the space under the top bar.
    <div className="fixed inset-0 z-[55] flex bg-background md:relative md:inset-auto md:h-[calc(100dvh-76px-1rem)] md:overflow-hidden md:rounded-3xl md:border">
      <aside aria-label="Other chats" className="hidden w-[17rem] shrink-0 overflow-y-auto border-r bg-card lg:block">
        <ConversationList conversations={conversations} userId={chat.user?.id} activeId={chat.id} />
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <ChatHeader summary={chat.summary} role={chat.user?.role} connected={chat.connected} />
        <MessageFeed
          key={chat.id ?? "resolving"}
          list={chat.list}
          userId={chat.user?.id}
          loading={chat.loading}
          failed={chat.failed}
          onReload={chat.reload}
          hasOlder={chat.hasOlder}
          loadingOlder={chat.loadingOlder}
          onLoadOlder={chat.loadOlder}
          onRetry={chat.retry}
        />
        <Composer role={chat.user?.role} disabled={!chat.id} send={chat.send} />
      </div>
    </div>
  );
}
