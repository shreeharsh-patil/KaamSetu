"use client";

import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ChevronDown } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { dayLabel, isMine } from "../format";
import type { MessageViewModel } from "../types";
import { MessageBubble } from "./message-bubble";

const FIVE_MINUTES = 5 * 60_000;

export function MessageFeed({
  list,
  userId,
  loading,
  failed,
  onReload,
  hasOlder,
  loadingOlder,
  onLoadOlder,
  onRetry,
}: {
  list: MessageViewModel[];
  userId?: string;
  loading: boolean;
  failed: boolean;
  onReload: () => void;
  hasOlder: boolean;
  loadingOlder: boolean;
  onLoadOlder: () => void;
  onRetry: (message: MessageViewModel) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const atBottom = useRef(true);
  const shown = useRef<{ first?: string; last?: string; height: number }>({ height: 0 });
  const [unseen, setUnseen] = useState(false);

  const first = list[0]?.id;
  const last = list[list.length - 1];

  const toBottom = (behavior: ScrollBehavior = "auto") => {
    box.current?.scrollTo({ top: box.current.scrollHeight, behavior });
    setUnseen(false);
  };

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const before = shown.current;
    if (before.last !== last?.id) {
      if (!before.last) toBottom();
      else if (atBottom.current || (last && isMine(last, userId))) toBottom("smooth");
      else setUnseen(true);
    } else if (before.first !== first) {
      // Older messages were added above: keep the reader where they were.
      el.scrollTop += el.scrollHeight - before.height;
    }
    shown.current = { first, last: last?.id, height: el.scrollHeight };
  });

  // Photos and the keyboard change the height after the first paint.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new ResizeObserver(() => {
      if (atBottom.current) el.scrollTop = el.scrollHeight;
    });
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="relative min-h-0 flex-1">
      <div
        ref={box}
        onScroll={(e) => {
          const el = e.currentTarget;
          atBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
          if (atBottom.current && unseen) setUnseen(false);
        }}
        role="log"
        aria-label="Chat messages"
        tabIndex={0}
        className="h-full overflow-y-auto overscroll-contain px-3 sm:px-5"
      >
        <div className="flex min-h-full flex-col justify-end py-3">
          {hasOlder && (
            <div className="flex justify-center pb-3">
              <Button variant="secondary" size="sm" className="h-11" onClick={onLoadOlder} isLoading={loadingOlder}>
                Earlier messages
              </Button>
            </div>
          )}
          {loading ? (
            <div aria-busy="true" aria-label="Loading conversation" className="space-y-3">
              <Skeleton className="h-12 w-3/5 rounded-[20px]" />
              <Skeleton className="ml-auto h-12 w-1/2 rounded-[20px]" />
              <Skeleton className="h-20 w-2/3 rounded-[20px]" />
              <Skeleton className="ml-auto h-12 w-2/5 rounded-[20px]" />
            </div>
          ) : failed ? (
            <div role="alert" className="m-auto max-w-xs text-center">
              <p className="text-lg font-bold">This chat did not load</p>
              <p className="mt-1 text-muted-foreground">Check your internet connection and try again.</p>
              <Button className="mt-4" onClick={onReload}>
                Try again
              </Button>
            </div>
          ) : list.length === 0 ? (
            <div className="m-auto max-w-xs text-center">
              <p className="font-display text-3xl">Say hello</p>
              <p className="mt-2 text-muted-foreground">
                Agree the time, share where to come, or send a photo of the problem.
              </p>
            </div>
          ) : (
            <ol>
              {list.map((message, i) => {
                const previous = list[i - 1];
                const next = list[i + 1];
                const day = dayLabel(message.createdAt);
                const endsGroup =
                  !next ||
                  next.senderId !== message.senderId ||
                  next.type === "SYSTEM" ||
                  Date.parse(next.createdAt) - Date.parse(message.createdAt) > FIVE_MINUTES;
                return (
                  <Fragment key={message.tempId ?? message.id}>
                    {(!previous || dayLabel(previous.createdAt) !== day) && (
                      <li className="py-3 text-center text-[13px] font-semibold text-muted-foreground">{day}</li>
                    )}
                    {message.type === "SYSTEM" ? (
                      <li className="mx-auto mb-3 w-fit max-w-[85%] rounded-full bg-sky px-4 py-1.5 text-center text-sm text-ink">
                        {message.content}
                      </li>
                    ) : (
                      <MessageBubble
                        message={message}
                        mine={isMine(message, userId)}
                        endsGroup={endsGroup}
                        onRetry={onRetry}
                      />
                    )}
                  </Fragment>
                );
              })}
            </ol>
          )}
        </div>
      </div>
      {unseen && (
        <Button
          variant="accent"
          size="sm"
          className="absolute bottom-2 left-1/2 h-11 -translate-x-1/2 shadow-float"
          onClick={() => toBottom("smooth")}
        >
          New message
          <ChevronDown />
        </Button>
      )}
    </div>
  );
}
