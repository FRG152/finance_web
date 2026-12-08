"use client";

import { BarChart3, Table2 } from "lucide-react";
import { useId, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Money } from "@/components/ui/money";
import { cn } from "@/lib/utils";

/**
 * Contenedor de toda gráfica (guía §6.4):
 * - la gráfica es una imagen con nombre accesible = la conclusión (`summary`);
 * - el botón "Ver como tabla" cambia la gráfica por una tabla con los mismos datos.
 */
type ChartTableColumn = { label: string; align?: "left" | "right" };
type ChartTableData = {
  caption: string;
  columns: ChartTableColumn[];
  rows: { key: string; cells: ReactNode[] }[];
};

type ChartContainerProps = {
  /** Conclusión de la gráfica en una frase, p. ej. "Tus gastos subieron 12 % respecto al mes pasado". */
  summary: string;
  table: ChartTableData;
  /** Alto (y ancho, si aplica) del área de la gráfica (clases de Tailwind). */
  heightClassName?: string;
  /** Leyenda accesible junto a la gráfica; se oculta cuando se ve la tabla (la tabla ya la incluye). */
  legend?: ReactNode;
  /** Distribución de gráfica + leyenda, p. ej. "grid items-center gap-5 sm:grid-cols-[10rem_1fr]". */
  layoutClassName?: string;
  className?: string;
  children: ReactNode;
};

function ChartContainer({
  summary,
  table,
  heightClassName = "h-56",
  legend,
  layoutClassName,
  className,
  children,
}: ChartContainerProps) {
  const [showTable, setShowTable] = useState(false);
  const regionId = useId();

  return (
    <figure data-slot="chart" className={cn("flex flex-col gap-2", className)}>
      <figcaption className="sr-only">{summary}</figcaption>
      <div id={regionId}>
        {showTable ? (
          <ChartTable {...table} />
        ) : (
          <div className={layoutClassName}>
            <div role="img" aria-label={summary} className={cn("relative w-full", heightClassName)}>
              {children}
            </div>
            {legend}
          </div>
        )}
      </div>
      <div className="flex justify-end">
        <Button
          variant="ghost"
          className="h-8 px-3 text-xs text-muted-foreground"
          aria-controls={regionId}
          onClick={() => setShowTable((v) => !v)}
        >
          {showTable ? <BarChart3 aria-hidden /> : <Table2 aria-hidden />}
          {showTable ? "Ver como gráfica" : "Ver como tabla"}
        </Button>
      </div>
    </figure>
  );
}

function ChartTable({ caption, columns, rows }: ChartTableData) {
  return (
    <div className="max-h-72 overflow-auto rounded-md" tabIndex={0} role="region" aria-label={caption}>
      <table className="w-full text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="sticky top-0 bg-card">
          <tr className="border-b border-border">
            {columns.map((column) => (
              <th
                key={column.label}
                scope="col"
                className={cn(
                  "py-2 text-xs font-medium text-muted-foreground",
                  column.align === "right" ? "pl-3 text-right" : "pr-3 text-left",
                )}
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="py-3 text-center text-muted-foreground">
                Sin datos en este periodo
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={row.key} className="border-b border-border last:border-0">
                {row.cells.map((cell, i) => (
                  <td
                    key={i}
                    className={cn("py-2 tabular-nums", columns[i]?.align === "right" ? "pl-3 text-right" : "pr-3")}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

/** Contenido del tooltip de Recharts con estilo del sistema y montos con <Money>. */
type TooltipRow = { key: string; label: string; color: string; cents: number };

function ChartTooltipBox({ title, rows }: { title?: string; rows: TooltipRow[] }) {
  return (
    <div className="min-w-36 space-y-1.5 rounded-md bg-popover px-3 py-2 text-xs text-popover-foreground shadow-lg">
      {title && <p className="font-medium">{title}</p>}
      {rows.map((row) => (
        <div key={row.key} className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <span aria-hidden className="size-2 rounded-full" style={{ background: row.color }} />
            {row.label}
          </span>
          <Money cents={row.cents} className="font-medium text-popover-foreground" />
        </div>
      ))}
    </div>
  );
}

export { ChartContainer, ChartTable, ChartTooltipBox };
export type { ChartContainerProps, ChartTableData, TooltipRow };
