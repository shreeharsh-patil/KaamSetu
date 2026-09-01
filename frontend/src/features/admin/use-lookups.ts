"use client";

/**
 * The admin list endpoints return ids, not names. These look the names up from
 * the other admin lists and the public catalogue, so screens can show people and
 * trades instead of database ids.
 */
import { useCallback, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { adminApi } from "./api";
import { shortId } from "./format";
import type { AdminUser, AdminWorker, Page } from "./types";

const MAX_PAGES = 10;

async function all<T>(fetchPage: (cursor?: string) => Promise<Page<T>>): Promise<T[]> {
  const out: T[] = [];
  let cursor: string | undefined;
  for (let i = 0; i < MAX_PAGES; i += 1) {
    const page = await fetchPage(cursor);
    out.push(...page.items);
    if (!page.hasMore || !page.nextCursor) break;
    cursor = page.nextCursor;
  }
  return out;
}

export function usePeople() {
  const users = useQuery({
    queryKey: ["admin", "directory", "users"],
    queryFn: () => all<AdminUser>((cursor) => adminApi.getUsers({ cursor })),
    staleTime: 60_000,
  });
  const workers = useQuery({
    queryKey: ["admin", "directory", "workers"],
    queryFn: () => all<AdminWorker>((cursor) => adminApi.getWorkers({ cursor })),
    staleTime: 60_000,
  });

  const userById = useMemo(() => new Map((users.data ?? []).map((u) => [u.id, u])), [users.data]);
  const workerByUserId = useMemo(() => new Map((workers.data ?? []).map((w) => [w.userId, w])), [workers.data]);

  /** Best human label we hold for a user id. */
  const nameOf = useCallback(
    (userId?: string | null) => {
      if (!userId) return "Nobody yet";
      const user = userById.get(userId);
      return workerByUserId.get(userId)?.name ?? user?.name ?? user?.email ?? user?.phone ?? `User ${shortId(userId)}`;
    },
    [userById, workerByUserId]
  );

  return { userById, workerByUserId, nameOf };
}

interface Category {
  id: string;
  name: string;
  slug: string;
}

export function useCategories() {
  const query = useQuery({
    queryKey: ["catalogue", "categories"],
    queryFn: async () => (await apiClient.get<{ categories: Category[] }>(API_ENDPOINTS.CATEGORIES.LIST)).categories,
    staleTime: 10 * 60_000,
  });
  return useMemo(() => new Map((query.data ?? []).map((c) => [c.id, c])), [query.data]);
}

export function useSkillNames() {
  const categories = useCategories();
  const ids = [...categories.keys()];
  const query = useQuery({
    queryKey: ["catalogue", "skills", ids],
    enabled: ids.length > 0,
    staleTime: 10 * 60_000,
    queryFn: async () => {
      const groups = await Promise.all(
        ids.map((id) =>
          apiClient.get<{ skills: Array<{ id: string; name: string }> }>(API_ENDPOINTS.CATEGORIES.SKILLS(id))
        )
      );
      return new Map(groups.flatMap((g) => g.skills).map((s) => [s.id, s.name]));
    },
  });
  return query.data ?? new Map<string, string>();
}
