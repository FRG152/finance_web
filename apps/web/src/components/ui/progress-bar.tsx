import { STATUS_BAR, type Tone } from "@/components/ui/status-badge";
import { formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * Barra de progreso de presupuestos y metas (guía §4.2). El porcentaje lo da la API (`usage`,
 * `progress`); la barra se llena hasta 100 % aunque el valor sea mayor.
 * Usa el tono del estado: getStatusConfig({ kind, status }).tone.
 */
type ProgressBarProps = {
  value: number;
  tone: Tone;
  /** Nombre accesible, p. ej. "Uso del presupuesto de Comida". */
  label: string;
  className?: string;
};

function ProgressBar({ value, tone, label, className }: ProgressBarProps) {
  const width = Math.min(Math.max(value, 0), 100);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(Math.min(value, 100))}
      aria-valuetext={formatPercent(value)}
      data-slot="progress-bar"
      className={cn("h-2 w-full overflow-hidden rounded-full bg-muted", className)}
    >
      <div className={cn("h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none", STATUS_BAR[tone])} style={{ width: `${width}%` }} />
    </div>
  );
}

export { ProgressBar };
