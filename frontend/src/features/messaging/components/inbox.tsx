"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { PageTitle } from "@/components/ui/panel";
import { Skeleton } from "@/components/ui/skeleton";
import { ToolArt } from "@/components/three/tool-art";
import { useAuth } from "@/features/auth/use-auth";
import { messagingApi } from "../api";
import { useConversations } from "../use-conversations";
import { ConversationList } from "./conversation-list";

export function Inbox() {
  const { user } = useAuth();
  const router = useRouter();
  const jobId = useSearchParams().get("job");
  const { conversations, isLoading, isError, refetch } = useConversations();
  const unread = conversations.reduce((sum, c) => sum + (c.unreadCount || 0), 0);
  const isWorker = user?.role === "WORKER";

  // Job lists link here as /messages?job=id: go straight to that chat.
  const forJob = useQuery({
    queryKey: ["conversation-resolve", jobId],
    queryFn: () => messagingApi.resolveConversationForJob(jobId!),
    enabled: Boolean(jobId),
    retry: false,
  });
  useEffect(() => {
    if (forJob.data) router.replace(`/messages/${forJob.data}`);
  }, [forJob.data, router]);

  const opening = Boolean(jobId) && !forJob.isError;

  return (
    <div className="mx-auto w-full max-w-3xl">
      <PageTitle title="Messages" note={unread ? `${unread} unread` : undefined} />

      {forJob.isError && (
        <p role="alert" className="mb-4 rounded-2xl bg-sky p-4 text-ink">
          The chat for that job is not open yet. It opens once a worker accepts.
        </p>
      )}

      {isLoading || opening ? (
        <div aria-busy="true" aria-label="Loading conversations" className="divide-y rounded-3xl bg-card">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-3.5">
              <Skeleton className="h-12 w-12 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            </div>
          ))}
        </div>
      ) : isError && conversations.length === 0 ? (
        <div role="alert" className="rounded-3xl bg-card p-6">
          <h2 className="text-2xl font-bold">Your messages did not load</h2>
          <p className="mt-2 text-muted-foreground">Check your internet connection and try again.</p>
          <Button className="mt-4" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      ) : conversations.length === 0 ? (
        <div className="rounded-3xl bg-card p-6 sm:p-8">
          <ToolArt trade="general-handyman" className="h-28 w-28" />
          <h2 className="mt-3 text-2xl font-bold">No chats yet</h2>
          <p className="mt-2 max-w-[48ch] text-muted-foreground">
            {isWorker
              ? "A chat with the customer opens when you accept a job."
              : "A chat with your worker opens when they accept your job."}
          </p>
          <Button asChild className="mt-4">
            <Link href={isWorker ? "/worker/offers" : "/customer/jobs/new"}>
              {isWorker ? "See job offers" : "Book a worker"}
            </Link>
          </Button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl bg-card">
          <ConversationList conversations={conversations} userId={user?.id} />
        </div>
      )}
    </div>
  );
}
