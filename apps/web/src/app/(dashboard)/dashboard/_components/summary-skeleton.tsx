import type { ReactNode } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

import { CARD_SPAN, CARD_TITLE } from "./summary-cards";

/**
 * Carga del Resumen (guía §6.3, "Estados de la vista"): cada tarjeta con su título real y bloques con
 * la forma del contenido. Es decorativo; el contenedor lleva aria-busy y el texto para lectores.
 */
function SkeletonCard({ title, className, children }: { title: string; className?: string; children: ReactNode }) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function Lines({ count }: { count: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }, (_, i) => (
        <Skeleton key={i} className="h-4 w-full" />
      ))}
    </div>
  );
}

function Figure() {
  return (
    <div className="space-y-2">
      <Skeleton className="h-9 w-40" />
      <Skeleton className="h-4 w-24" />
    </div>
  );
}

export function SummarySkeleton() {
  return (
    <>
      <SkeletonCard title={CARD_TITLE.netWorth} className={CARD_SPAN.netWorth}>
        <Figure />
        <Lines count={5} />
      </SkeletonCard>
      <SkeletonCard title={CARD_TITLE.income}>
        <Figure />
      </SkeletonCard>
      <SkeletonCard title={CARD_TITLE.expenses}>
        <Figure />
      </SkeletonCard>
      <SkeletonCard title={CARD_TITLE.categories} className={CARD_SPAN.categories}>
        <div className="flex flex-col items-center gap-5 sm:flex-row">
          <Skeleton className="size-40 shrink-0 rounded-full" />
          <div className="w-full flex-1">
            <Lines count={5} />
          </div>
        </div>
      </SkeletonCard>
      <SkeletonCard title={CARD_TITLE.budgets} className={CARD_SPAN.budgets}>
        <Lines count={4} />
      </SkeletonCard>
      <SkeletonCard title={CARD_TITLE.trend} className={CARD_SPAN.trend}>
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-56 w-full" />
      </SkeletonCard>
      <SkeletonCard title={CARD_TITLE.goals} className={CARD_SPAN.goals}>
        <Lines count={4} />
      </SkeletonCard>
      <SkeletonCard title={CARD_TITLE.recent} className={CARD_SPAN.recent}>
        <Lines count={5} />
      </SkeletonCard>
    </>
  );
}
