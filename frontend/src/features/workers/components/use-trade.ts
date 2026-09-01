"use client";

import { useQuery } from "@tanstack/react-query";
import { tradeFor, type Trade } from "@/components/three/tool-art";
import { workersApi } from "../api";
import type { WorkerProfile } from "../types";

export function useCategories() {
  return useQuery({ queryKey: ["service-categories"], queryFn: workersApi.categories, staleTime: 10 * 60 * 1000 });
}

/** The tool that stands for this worker, from their main category. */
export function useTrade(profile?: WorkerProfile): { trade: Trade; name: string | null } {
  const categories = useCategories();
  const category = categories.data?.find((c) => c.id === profile?.primaryCategoryId);
  return { trade: tradeFor(category?.slug ?? profile?.skills[0]?.skillName), name: category?.name ?? null };
}
