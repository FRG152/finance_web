"use client";

import { useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api";
import { useDashboardSummary } from "@/lib/dashboard";
import { formatMonthYear } from "@/lib/format";
import { queryKeys } from "@/lib/query-client";
import { useMe } from "@/lib/session";
import { cn } from "@/lib/utils";

import { SummaryCards } from "./summary-cards";
import { SummarySkeleton } from "./summary-skeleton";
import { greetingFor, useLocalClock } from "./use-local-clock";

/** Primer nombre de AuthUser.name para el saludo. */
function firstName(name: string) {
  return name.trim().split(/\s+/)[0] ?? name;
}

/** Resumen (guía §6.3): encabezado con saludo y la cuadrícula de C-20 con sus estados. */
export function DashboardView() {
  const queryClient = useQueryClient();
  const { data: user } = useMe();
  const clock = useLocalClock();
  const { data: summary, error, isPending, isError, refetch, isFetching } = useDashboardSummary();

  // 401: la sesión venció. Se marca "sin sesión" y SessionGate lleva a Inicio de sesión (no se muestra error).
  const unauthorized = error instanceof ApiError && error.status === 401;
  useEffect(() => {
    if (unauthorized) queryClient.setQueryData(queryKeys.me, null);
  }, [unauthorized, queryClient]);

  const greeting = `${greetingFor(clock?.hour)}${user ? `, ${firstName(user.name)}` : ""}`;

  return (
    <div className="flex flex-col gap-5 lg:gap-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 space-y-1.5">
          <h1 className="text-2xl font-medium tracking-tight">{greeting}</h1>
          {summary ? (
            <p className="text-sm text-muted-foreground">Así va tu dinero en {formatMonthYear(summary.period.from)}</p>
          ) : (
            isPending && <Skeleton className="h-5 w-56" />
          )}
        </div>
        <Link href="/transacciones" className={cn(buttonVariants(), "hidden md:inline-flex")}>
          <Plus aria-hidden />
          Nueva transacción
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5 lg:grid-cols-3" aria-busy={isPending || undefined}>
        {summary ? (
          <SummaryCards summary={summary} today={clock?.today} />
        ) : isError && !unauthorized ? (
          <Card className="md:col-span-2 lg:col-span-3">
            <ErrorState
              message="No pudimos cargar tu resumen. Revisa tu conexión e inténtalo de nuevo."
              onRetry={() => void refetch()}
              retrying={isFetching}
            />
          </Card>
        ) : (
          <>
            <p role="status" className="sr-only">
              Cargando tu resumen…
            </p>
            <SummarySkeleton />
          </>
        )}
      </div>
    </div>
  );
}
