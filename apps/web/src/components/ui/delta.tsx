import { Minus, TrendingDown, TrendingUp } from "lucide-react";

import { formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * Variación porcentual contra el periodo anterior. Guía §5 (Delta) y §2.3.
 * `increaseIs` dice si subir es bueno (ingresos) o malo (gastos); la UI no calcula el porcentaje.
 */
type DeltaProps = {
  /** Porcentaje que entrega la API (12.5 = 12.5 %). null = sin datos del periodo anterior. */
  value: number | null;
  increaseIs: "good" | "bad";
  /** Contra qué se compara, para el texto de lectores. */
  comparison?: string;
  className?: string;
};

function Delta({ value, increaseIs, comparison = "respecto al mes anterior", className }: DeltaProps) {
  if (value === null) {
    return (
      <span data-slot="delta" className={cn("text-xs text-muted-foreground", className)}>
        Sin datos del mes anterior
      </span>
    );
  }

  const up = value > 0;
  const flat = value === 0;
  const good = flat ? null : up === (increaseIs === "good");
  const Icon = flat ? Minus : up ? TrendingUp : TrendingDown;
  const tone =
    good === null ? "bg-neutral-status-soft text-neutral-status" : good ? "bg-income-soft text-income" : "bg-expense-soft text-expense";
  const verb = flat ? "Sin cambio" : up ? "Aumentó" : "Disminuyó";
  const amount = formatPercent(Math.abs(value));

  return (
    <span
      data-slot="delta"
      className={cn("inline-flex items-center gap-1 rounded-sm px-1.5 py-0.5 text-xs font-medium tabular-nums", tone, className)}
    >
      <Icon aria-hidden className="size-3.5" />
      <span aria-hidden>{flat ? "0 %" : amount}</span>
      <span className="sr-only">{flat ? `${verb} ${comparison}` : `${verb} ${amount} ${comparison}`}</span>
    </span>
  );
}

export { Delta };
export type { DeltaProps };
