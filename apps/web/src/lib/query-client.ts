import { QueryClient } from "@tanstack/react-query";

import { ApiError } from "@/lib/api";

/** Claves de query por recurso. Todas las consultas y las invalidaciones usan estas. */
export const queryKeys = {
  me: ["auth", "me"] as const,
  dashboardSummary: ["dashboard", "summary"] as const,
};

/** Los errores 4xx no se reintentan (sesión, validación); los de red y 5xx, una vez. */
function shouldRetry(failureCount: number, error: unknown) {
  if (error instanceof ApiError && error.status >= 400 && error.status < 500) return false;
  return failureCount < 1;
}

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { staleTime: 30_000, retry: shouldRetry },
      mutations: { retry: false },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

/** Un cliente nuevo por render en el servidor; uno solo en el navegador. */
export function getQueryClient() {
  if (typeof window === "undefined") return makeQueryClient();
  browserQueryClient ??= makeQueryClient();
  return browserQueryClient;
}
