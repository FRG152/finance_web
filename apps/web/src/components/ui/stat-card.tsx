import type { ReactNode } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Money } from "@/components/ui/money";

/**
 * Una métrica con cifra grande (guía §5 StatCard): título, monto, variación y, opcionalmente,
 * una mini gráfica o un desglose debajo.
 */
type StatCardProps = {
  title: string;
  /** Monto en centavos (puede ser negativo, p. ej. un balance del periodo). */
  cents: number;
  /** Normalmente un <Delta>. */
  delta?: ReactNode;
  /** Acción del encabezado, p. ej. un enlace "Ver todo". */
  action?: ReactNode;
  /** Texto corto bajo la cifra, p. ej. "Diciembre 2026". */
  description?: ReactNode;
  size?: "figure" | "display";
  variant?: "default" | "accent";
  children?: ReactNode;
  className?: string;
};

function StatCard({ title, cents, delta, action, description, size = "figure", variant, children, className }: StatCardProps) {
  return (
    <Card variant={variant} className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {action}
      </CardHeader>
      <CardContent>
        <div className="space-y-1.5">
          <p className="leading-none">
            <Money cents={cents} size={size} />
          </p>
          {(delta || description) && (
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              {delta}
              {description}
            </div>
          )}
        </div>
        {children}
      </CardContent>
    </Card>
  );
}

export { StatCard };
export type { StatCardProps };
