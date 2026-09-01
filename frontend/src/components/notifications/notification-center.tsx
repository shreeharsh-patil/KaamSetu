"use client";

import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Briefcase, CheckCheck, ChevronRight, IndianRupee, Info, MessageSquare } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { PageTitle } from "@/components/ui/panel";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { ToolArt } from "@/components/three/tool-art";
import { useAuth } from "@/features/auth/use-auth";
import { notificationsApi } from "@/features/notifications/api";
import { notificationHref } from "@/features/notifications/href";
import type { AppNotification } from "@/features/notifications/types";
import { dayLabel, timeLabel } from "@/features/messaging/format";
import { cn } from "@/lib/utils";

const KEY = ["notifications"] as const;

/** Says what kind of thing happened, which the title does not always. */
function kind(type: AppNotification["type"]) {
  if (type === "MESSAGE" || type === "NEW_MESSAGE") return { Icon: MessageSquare, label: "Message" };
  if (type === "PAYMENT") return { Icon: IndianRupee, label: "Payment" };
  if (type.startsWith("JOB_")) return { Icon: Briefcase, label: "Job" };
  return { Icon: Info, label: "KaamSetu" };
}

function Row({ item, href, onOpen }: { item: AppNotification; href: string | null; onOpen: () => void }) {
  const { Icon, label } = kind(item.type);
  const body = (
    <>
      <span
        className={cn(
          "mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xl",
          item.read ? "bg-secondary text-muted-foreground" : "bg-rani text-white"
        )}
      >
        <Icon role="img" aria-label={label} />
      </span>
      <span className="min-w-0 flex-1 text-left">
        <span className="flex items-baseline justify-between gap-3">
          <span className={cn("text-[17px] leading-snug", item.read ? "font-semibold" : "font-bold")}>
            {!item.read && <span className="sr-only">Unread: </span>}
            {item.title}
          </span>
          <time dateTime={item.createdAt} className="shrink-0 text-xs text-muted-foreground">
            {timeLabel(item.createdAt)}
          </time>
        </span>
        <span className={cn("line-clamp-2 break-words text-[15px]", item.read && "text-muted-foreground")}>
          {item.body}
        </span>
      </span>
      {href && <ChevronRight aria-hidden className="mt-4 shrink-0 text-muted-foreground" />}
    </>
  );
  const className = cn(
    "flex w-full items-start gap-3 px-4 py-4 transition-colors hover:bg-foreground/[0.04] sm:px-5",
    !item.read && "bg-rani/[0.07]"
  );

  return href ? (
    <Link href={href} onClick={onOpen} className={className}>
      {body}
    </Link>
  ) : (
    <button type="button" onClick={onOpen} className={className}>
      {body}
    </button>
  );
}

export function NotificationCenter({ className }: { className?: string }) {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const { data, isPending, isError, refetch } = useQuery({
    queryKey: KEY,
    queryFn: () => notificationsApi.getNotifications(),
    refetchInterval: 10_000,
  });
  const notifications = data ?? [];
  const unread = notifications.filter((n) => !n.read).length;

  /** Show the change at once, then let the server confirm it. */
  const setRead = async (id?: string) => {
    await queryClient.cancelQueries({ queryKey: KEY, exact: true });
    const previous = queryClient.getQueryData<AppNotification[]>(KEY);
    queryClient.setQueryData<AppNotification[]>(KEY, (list) =>
      list?.map((n) => (!id || n.id === id ? { ...n, read: true } : n))
    );
    return { previous };
  };
  const settle = () => queryClient.invalidateQueries({ queryKey: KEY });

  const markRead = useMutation({
    mutationFn: (id: string) => notificationsApi.markAsRead(id),
    onMutate: (id) => setRead(id),
    onSettled: settle,
  });
  const markAll = useMutation({
    mutationFn: () => notificationsApi.markAllAsRead(),
    onMutate: () => setRead(),
    onError: (_e, _v, context) => {
      queryClient.setQueryData(KEY, context?.previous);
      toast.problem("Could not mark them as read. Try again.");
    },
    onSettled: settle,
  });

  const days: Array<{ day: string; items: AppNotification[] }> = [];
  for (const item of [...notifications].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))) {
    const day = dayLabel(item.createdAt);
    const group = days[days.length - 1];
    if (group?.day === day) group.items.push(item);
    else days.push({ day, items: [item] });
  }

  return (
    <div className={cn("w-full", className)}>
      <PageTitle title="Notifications" note={unread ? `${unread} unread` : undefined}>
        {unread > 0 && (
          <Button variant="secondary" size="sm" className="h-11" onClick={() => markAll.mutate()}>
            <CheckCheck />
            Mark all read
          </Button>
        )}
      </PageTitle>

      {isPending ? (
        <div aria-busy="true" aria-label="Loading notifications" className="divide-y rounded-3xl bg-card">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex gap-3 px-4 py-4 sm:px-5">
              <Skeleton className="h-11 w-11 shrink-0 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-5 w-52 max-w-full" />
                <Skeleton className="h-4 w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : isError && !data ? (
        <div role="alert" className="rounded-3xl bg-card p-6">
          <h2 className="text-2xl font-bold">Notifications did not load</h2>
          <p className="mt-2 text-muted-foreground">Check your internet connection and try again.</p>
          <Button className="mt-4" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      ) : days.length === 0 ? (
        <div className="rounded-3xl bg-card p-6 sm:p-8">
          <ToolArt trade="general-handyman" className="h-28 w-28" />
          <h2 className="mt-3 text-2xl font-bold">Nothing yet</h2>
          <p className="mt-2 max-w-[48ch] text-muted-foreground">
            New messages and changes to your jobs show up here.
          </p>
          <Button asChild className="mt-4">
            <Link href={user?.role === "WORKER" ? "/worker/offers" : "/customer/jobs"}>
              {user?.role === "WORKER" ? "See job offers" : "See your jobs"}
            </Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          {days.map(({ day, items }) => (
            <section key={day} aria-label={day}>
              <h2 className="mb-2 px-1 text-lg font-bold">{day}</h2>
              <ul className="divide-y overflow-hidden rounded-3xl bg-card">
                {items.map((item) => (
                  <li key={item.id}>
                    <Row
                      item={item}
                      href={notificationHref(item, user?.role)}
                      onOpen={() => {
                        if (!item.read) markRead.mutate(item.id);
                      }}
                    />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
