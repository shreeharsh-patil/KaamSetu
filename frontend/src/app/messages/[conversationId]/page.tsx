"use client";

import { use } from "react";
import { ChatView } from "@/features/messaging/components/chat-view";

export default function ChatConversationPage({
  params,
  searchParams,
}: {
  params: Promise<{ conversationId: string }>;
  searchParams: Promise<{ job?: string }>;
}) {
  const { conversationId } = use(params);
  const { job } = use(searchParams);

  return <ChatView key={conversationId} routeId={conversationId} jobParam={job} />;
}
