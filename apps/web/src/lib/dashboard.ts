"use client";

import type { DashboardSummary } from "@finance/shared";
import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api";
import { queryKeys } from "@/lib/query-client";

/** C-20: `GET /api/dashboard/summary` del mes en curso (D-014). Todo viene calculado de la API. */
export function useDashboardSummary() {
  return useQuery({
    queryKey: queryKeys.dashboardSummary,
    queryFn: () => api<DashboardSummary>("/dashboard/summary"),
  });
}
