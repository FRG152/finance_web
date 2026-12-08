"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { useEffect, type ReactNode } from "react";

import { ThemeProvider } from "@/components/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { getQueryClient } from "@/lib/query-client";
import { setMocksReady, USE_MOCKS } from "@/mocks/config";

/**
 * Con NEXT_PUBLIC_USE_MOCKS=true arranca MSW en el navegador (import dinámico: con los mocks apagados
 * nunca se descarga). La app se pinta de inmediato; `api()` espera a que los mocks estén listos.
 */
function useMocks() {
  useEffect(() => {
    if (!USE_MOCKS) return;
    import("@/mocks/browser")
      .then(({ startMocks }) => startMocks())
      .catch((error: unknown) => console.error("No se pudieron arrancar los mocks (MSW).", error))
      .finally(setMocksReady);
  }, []);
}

export function Providers({ children }: { children: ReactNode }) {
  useMocks();
  return (
    <ThemeProvider>
      <QueryClientProvider client={getQueryClient()}>
        <TooltipProvider>{children}</TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
