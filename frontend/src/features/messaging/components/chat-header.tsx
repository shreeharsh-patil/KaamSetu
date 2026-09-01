"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ChevronRight } from "@/components/icons";
import { StatusBadge } from "@/components/shared/status-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { jobsApi } from "@/features/jobs/api";
import { QUERY_KEYS } from "@/lib/api/query-keys";
import { jobHref } from "../format";
import type { ConversationSummary } from "../types";

export function ChatHeader({
  summary,
  role,
  connected,
}: {
  summary?: ConversationSummary;
  role?: string;
  connected: boolean;
}) {
  const jobId = summary?.jobId;
  const { data: job } = useQuery({
    queryKey: QUERY_KEYS.JOBS.DETAIL(jobId ?? ""),
    queryFn: () => jobsApi.getJobById(jobId!),
    enabled: Boolean(jobId),
  });
  const person = summary?.otherParticipant;
  const name = person?.name || "Chat";

  return (
    <header className="shrink-0 border-b bg-card pt-[env(safe-area-inset-top)]">
      <div className="flex items-center gap-2 px-2 py-2 sm:px-3">
        <Link
          href="/messages"
          aria-label="Back to all messages"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xl hover:bg-foreground/[0.07] lg:hidden"
        >
          <ArrowLeft />
        </Link>
        <Avatar className="h-11 w-11 lg:ml-1">
          {person?.avatarUrl && <AvatarImage src={person.avatarUrl} alt="" />}
          <AvatarFallback>{name.slice(0, 1).toUpperCase()}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-lg font-bold leading-tight">{name}</h1>
          <p className="truncate text-sm text-muted-foreground" aria-live="polite">
            {connected ? (person?.role === "WORKER" ? "Your worker" : person?.role === "CUSTOMER" ? "Customer" : "Support") : "Reconnecting"}
          </p>
        </div>
      </div>
      {summary && jobId && (
        <Link
          href={jobHref(role, jobId)}
          className="flex min-h-touch items-center gap-3 border-t px-4 py-2 hover:bg-foreground/[0.04]"
        >
          <span className="min-w-0 flex-1 truncate text-sm font-semibold">{summary.jobTitle}</span>
          {job && <StatusBadge status={job.status} />}
          <span className="sr-only">Open job</span>
          <ChevronRight className="shrink-0" />
        </Link>
      )}
    </header>
  );
}
