"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { adminApi } from "@/features/admin/api";
import { ageOf } from "@/features/admin/format";
import { AdminHeader } from "@/features/admin/components/admin-header";
import { DecisionQueue, type Queue } from "@/features/admin/components/decision-queue";
import { PlatformNumbers } from "@/features/admin/components/platform-numbers";
import type { Page } from "@/features/admin/types";

/** Count and longest wait for a queue. Lists are newest first, so the oldest is last. */
function queueOf(page?: Page<{ createdAt: string }>) {
  if (!page) return { count: null, more: false, oldest: null };
  const last = page.items[page.items.length - 1];
  return { count: page.items.length, more: page.hasMore, oldest: last && !page.hasMore ? ageOf(last.createdAt) : null };
}

export default function AdminOverviewPage() {
  const stats = useQuery({ queryKey: ["admin", "stats"], queryFn: adminApi.getStats });
  const verifications = useQuery({
    queryKey: ["admin", "queue", "verifications"],
    queryFn: () => adminApi.getVerifications({ status: "PENDING" }),
  });
  const disputes = useQuery({ queryKey: ["admin", "queue", "disputes"], queryFn: () => adminApi.getDisputes({ status: "OPEN" }) });
  const reports = useQuery({
    queryKey: ["admin", "queue", "reports"],
    queryFn: () => adminApi.getReports({ status: "PENDING" }),
  });
  const investigating = useQuery({
    queryKey: ["admin", "queue", "investigating"],
    queryFn: () => adminApi.getReports({ status: "INVESTIGATING" }),
  });

  const unresolved: Page<{ createdAt: string }> | undefined =
    reports.data && investigating.data
      ? {
          items: [...reports.data.items, ...investigating.data.items].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
          hasMore: reports.data.hasMore || investigating.data.hasMore,
          nextCursor: null,
        }
      : undefined;

  const queues: Queue[] = [
    { href: "/admin/verifications", one: "worker to verify", many: "workers to verify", ...queueOf(verifications.data) },
    { href: "/admin/disputes", one: "open dispute", many: "open disputes", ...queueOf(disputes.data) },
    { href: "/admin/reports", one: "unresolved report", many: "unresolved reports", ...queueOf(unresolved) },
  ];
  const queries = [verifications, disputes, reports, investigating];

  return (
    <div>
      <AdminHeader title="Overview" />
      <DecisionQueue
        queues={queues}
        failed={queries.some((q) => q.isError)}
        onRetry={() => queries.forEach((q) => q.refetch())}
      />
      <PlatformNumbers stats={stats.data} failed={stats.isError} onRetry={() => stats.refetch()} />
      <p className="mt-8 text-muted-foreground">
        Looking for a record? Search{" "}
        <Link href="/admin/users" className="font-semibold text-foreground underline decoration-accent decoration-2 underline-offset-4">
          users
        </Link>
        ,{" "}
        <Link href="/admin/workers" className="font-semibold text-foreground underline decoration-accent decoration-2 underline-offset-4">
          workers
        </Link>{" "}
        or{" "}
        <Link href="/admin/jobs" className="font-semibold text-foreground underline decoration-accent decoration-2 underline-offset-4">
          jobs
        </Link>
        .
      </p>
    </div>
  );
}
