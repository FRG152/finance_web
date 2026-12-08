"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip, type TooltipContentProps } from "recharts";

import { ChartContainer, ChartTooltipBox } from "@/components/charts/chart-container";
import { groupCategories, type CategoryAmount, type CategorySlice } from "@/components/charts/group-categories";
import { Money } from "@/components/ui/money";
import { formatPercent } from "@/lib/format";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/**
 * "¿A dónde se va tu dinero?" (guía §6.3 y §6.4): dona con el total al centro y leyenda con las
 * 5 categorías de más gasto + "Otros". Recibe `expensesByCategory` de C-20 tal cual.
 */
type CategoryDonutChartProps = {
  categories: CategoryAmount[];
  /** Total de gastos del periodo (C-20 `cashFlow.totalExpenses`). */
  total: number;
  /** Conclusión; por defecto se arma con la categoría principal. */
  summary?: string;
};

function defaultSummary(slices: CategorySlice[]) {
  const top = slices[0];
  return top
    ? `La categoría con más gasto es ${top.name}, con ${formatPercent(top.share)} del total.`
    : "Sin gastos en este periodo.";
}

function DonutTooltip({ active, payload }: TooltipContentProps) {
  const slice = payload?.[0]?.payload as CategorySlice | undefined;
  if (!active || !slice) return null;
  return (
    <ChartTooltipBox
      title={`${slice.name} · ${formatPercent(slice.share)}`}
      rows={[{ key: slice.categoryId, label: "Gasto", color: slice.color, cents: slice.amount }]}
    />
  );
}

function CategoryDonutChart({ categories, total, summary }: CategoryDonutChartProps) {
  const reducedMotion = useReducedMotion();
  const slices = groupCategories(categories);

  return (
    <ChartContainer
      summary={summary ?? defaultSummary(slices)}
      heightClassName="mx-auto size-40"
      layoutClassName="grid items-center gap-5 sm:grid-cols-[10rem_1fr]"
      table={{
        caption: "Gasto por categoría",
        columns: [{ label: "Categoría" }, { label: "Monto", align: "right" }, { label: "% del gasto", align: "right" }],
        rows: slices.map((s) => ({
          key: s.categoryId,
          cells: [s.name, <Money key="m" cents={s.amount} />, formatPercent(s.share)],
        })),
      }}
      legend={
        <ul className="space-y-2.5">
          {slices.map((s) => (
            <li key={s.categoryId} className="flex items-center gap-2 text-sm">
              <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ background: s.color }} />
              <span className="min-w-0 flex-1 truncate">{s.name}</span>
              <span className="text-xs text-muted-foreground tabular-nums">{formatPercent(s.share)}</span>
              <Money cents={s.amount} className="min-w-24 text-right font-medium" />
            </li>
          ))}
        </ul>
      }
    >
      <ResponsiveContainer width="100%" height="100%">
        <PieChart accessibilityLayer={false}>
          <Pie
            data={slices}
            dataKey="amount"
            nameKey="name"
            innerRadius="72%"
            outerRadius="100%"
            paddingAngle={slices.length > 1 ? 2 : 0}
            cornerRadius={4}
            stroke="none"
            isAnimationActive={!reducedMotion}
          >
            {slices.map((s) => (
              <Cell key={s.categoryId} fill={s.color} />
            ))}
          </Pie>
          <Tooltip content={DonutTooltip} />
        </PieChart>
      </ResponsiveContainer>
      <div aria-hidden className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xs text-muted-foreground">Total</span>
        <Money cents={total} className="text-sm font-medium" />
      </div>
    </ChartContainer>
  );
}

export { CategoryDonutChart };
export type { CategoryDonutChartProps };
