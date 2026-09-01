"use client";

import Link from "next/link";
import { ImageIcon, MapPin } from "@/components/icons";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { listTime, previewText } from "../format";
import type { ConversationSummary } from "../types";

export function ConversationList({
  conversations,
  userId,
  activeId,
}: {
  conversations: ConversationSummary[];
  userId?: string;
  activeId?: string;
}) {
  return (
    <ul aria-label="Conversations" className="divide-y">
      {conversations.map((c) => {
        const last = c.lastMessage;
        const name = c.otherParticipant.name || "User";
        const unread = c.unreadCount > 0 && c.id !== activeId;
        return (
          <li key={c.id}>
            <Link
              href={`/messages/${c.id}`}
              aria-current={c.id === activeId ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-foreground/[0.04]",
                c.id === activeId && "bg-foreground/[0.07]"
              )}
            >
              <Avatar className="h-12 w-12">
                {c.otherParticipant.avatarUrl && <AvatarImage src={c.otherParticipant.avatarUrl} alt="" />}
                <AvatarFallback>{name.slice(0, 1).toUpperCase()}</AvatarFallback>
              </Avatar>
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-2">
                  <span className="truncate text-[17px] font-bold">{name}</span>
                  <time
                    dateTime={last?.createdAt ?? c.updatedAt}
                    className={cn(
                      "shrink-0 text-xs",
                      unread ? "font-bold text-destructive" : "text-muted-foreground"
                    )}
                  >
                    {listTime(last?.createdAt || c.lastMessageAt || c.updatedAt)}
                  </time>
                </span>
                <span className="flex items-center gap-2">
                  <span
                    className={cn(
                      "flex min-w-0 flex-1 items-center gap-1.5 text-[15px]",
                      unread ? "font-semibold" : "text-muted-foreground"
                    )}
                  >
                    {last?.type === "IMAGE" && <ImageIcon className="shrink-0" />}
                    {last?.type === "LOCATION" && <MapPin className="shrink-0" />}
                    <span className="truncate">
                      {last && last.senderId === userId ? "You: " : ""}
                      {previewText(last)}
                    </span>
                  </span>
                  {unread && (
                    <span className="flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full bg-rani px-1.5 text-xs font-bold text-white">
                      {c.unreadCount > 99 ? "99+" : c.unreadCount}
                      <span className="sr-only"> unread</span>
                    </span>
                  )}
                </span>
                <span className="block truncate text-[13px] text-muted-foreground">{c.jobTitle}</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
