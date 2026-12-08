"use client";

import { useId } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
} from "recharts";

import { ChartContainer, ChartTooltipBox } from "@/components/charts/chart-container";
import { Money } from "@/components/ui/money";
import { formatLongDate, formatMoneyCompact, formatShortDate } from "@/lib/format";
import { usePrivacy } from "@/lib/privacy";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/**
 * Tendencia diaria de ingresos y gastos (guía §6.3 y §6.4). Recibe `trend` de C-20 tal cual.
 */
type TrendPoint = { date: string; income: number; expenses: number };

type TrendAreaChartProps = {
  points: TrendPoint[];
  /** Conclusión de la gráfica (la arma quien la usa con datos de la API). */
  summary: string;
  /**
   * Último día con datos reales ("YYYY-MM-DD", hoy en la zona horaria del usuario). Los días posteriores
   * se dejan en el eje pero sin línea (C-20 los manda en 0). Lo pasa quien usa la gráfica: no se
   * calcula aquí para no leer la hora durante el render (Next lo marca como valor inestable).
   */
  lastDate: string;
  heightClassName?: string;
};

const SERIES = [
  { key: "income", label: "Ingresos", color: "var(--income)" },
  { key: "expenses", label: "Gastos", color: "var(--expense)" },
] as const;

type ChartPoint = { date: string; income: number | null; expenses: number | null };

const AXIS_TICK = { fontSize: 12, fill: "var(--muted-foreground)" };

function TrendTooltip({ active, payload }: TooltipContentProps) {
  const point = payload?.[0]?.payload as ChartPoint | undefined;
  if (!active || !point || point.income === null || point.expenses === null) return null;
  const values = { income: point.income, expenses: point.expenses };
  return (
    <ChartTooltipBox
      title={formatLongDate(point.date)}
      rows={SERIES.map((s) => ({ key: s.key, label: s.label, color: s.color, cents: values[s.key] }))}
    />
  );
}

function TrendAreaChart({ points, summary, lastDate, heightClassName = "h-56" }: TrendAreaChartProps) {
  const { hidden } = usePrivacy();
  const reducedMotion = useReducedMotion();
  const gradientId = useId().replace(/:/g, "");
  const until = lastDate;
  const pastPoints = points.filter((p) => p.date <= until);
  const data: ChartPoint[] = points.map((p) =>
    p.date <= until ? p : { date: p.date, income: null, expenses: null },
  );

  return (
    <div className="space-y-3">
      <ul className="flex items-center gap-4 text-xs text-muted-foreground" aria-hidden>
        {SERIES.map((s) => (
          <li key={s.key} className="flex items-center gap-1.5">
            <span className="size-2 rounded-full" style={{ background: s.color }} />
            {s.label}
          </li>
        ))}
      </ul>
      <ChartContainer
        summary={summary}
        heightClassName={heightClassName}
        table={{
          caption: "Ingresos y gastos por día",
          columns: [{ label: "Fecha" }, { label: "Ingresos", align: "right" }, { label: "Gastos", align: "right" }],
          rows: pastPoints
            .filter((p) => p.income > 0 || p.expenses > 0)
            .map((p) => ({
              key: p.date,
              cells: [formatShortDate(p.date), <Money key="i" cents={p.income} />, <Money key="e" cents={p.expenses} />],
            })),
        }}
      >
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 0 }} accessibilityLayer={false}>
            <defs>
              {SERIES.map((s) => (
                <linearGradient key={s.key} id={`${gradientId}-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={s.color} stopOpacity={0.25} />
                  <stop offset="100%" stopColor={s.color} stopOpacity={0} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis
              dataKey="date"
              tickFormatter={formatShortDate}
              tick={AXIS_TICK}
              tickLine={false}
              axisLine={false}
              minTickGap={24}
            />
            <YAxis
              hide={hidden}
              width={56}
              tickFormatter={formatMoneyCompact}
              tick={AXIS_TICK}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip content={TrendTooltip} cursor={{ stroke: "var(--border)" }} />
            {SERIES.map((s) => (
              <Area
                key={s.key}
                type="monotone"
                dataKey={s.key}
                name={s.label}
                stroke={s.color}
                strokeWidth={2}
                fill={`url(#${gradientId}-${s.key})`}
                isAnimationActive={!reducedMotion}
                activeDot={{ r: 4, strokeWidth: 0 }}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </ChartContainer>
    </div>
  );
}

export { TrendAreaChart };
export type { TrendAreaChartProps, TrendPoint };
