"use client";

import type { TransactionType } from "@finance/shared";

import { cn } from "@/lib/utils";
import { usePrivacy } from "@/lib/privacy";

/** Muestra un monto en centavos. Guía §3.1. Respeta el modo privado (§3.3). */
type MoneyProps = {
  /** Monto en centavos. Con `type` debe ser positivo; sin `type` puede ser negativo (saldos). */
  cents: number;
  /** Agrega signo, color y texto para lectores según el tipo de movimiento. */
  type?: TransactionType;
  size?: "body" | "figure" | "display";
  /** Formato corto ($1.2 k). Solo para ejes y etiquetas de gráficas. */
  compact?: boolean;
  /** Pinta el color del tipo. Por defecto, true si hay `type`. */
  colored?: boolean;
  currency?: string;
  className?: string;
};

const LOCALE = "es-MX";
const MINUS = "−";
const HIDDEN = "••••";

const SIGN: Record<TransactionType, string> = { income: "+", expense: MINUS, transfer: "" };
const SR_PREFIX: Record<TransactionType, string> = {
  income: "Ingreso de ",
  expense: "Gasto de ",
  transfer: "Transferencia de ",
};
const COLOR: Record<TransactionType, string> = {
  income: "text-income",
  expense: "text-expense",
  transfer: "text-transfer",
};

const SIZE = {
  body: { whole: "", minor: "" },
  figure: {
    whole: "text-2xl md:text-3xl font-medium tracking-tight",
    minor: "text-lg md:text-xl text-muted-foreground",
  },
  display: {
    whole: "text-3xl sm:text-4xl font-medium tracking-tight",
    minor: "text-xl sm:text-2xl text-muted-foreground",
  },
} as const;

function formatParts(cents: number, currency: string, compact: boolean) {
  const format = new Intl.NumberFormat(LOCALE, {
    style: "currency",
    currency,
    ...(compact ? { notation: "compact", maximumFractionDigits: 1 } : {}),
  });
  // Mismo cálculo que formatMoney de @finance/shared: centavos → unidades solo para mostrar.
  return format.formatToParts(Math.abs(cents) / 100);
}

function Money({ cents, type, size = "body", compact = false, colored, currency = "MXN", className }: MoneyProps) {
  const { hidden } = usePrivacy();
  const negative = !type && cents < 0;
  const sign = type ? SIGN[type] : negative ? MINUS : "";
  const showColor = colored ?? Boolean(type);
  const sizes = SIZE[size];

  const parts = formatParts(cents, currency, compact);
  const symbol = parts.find((p) => p.type === "currency")?.value ?? "$";
  const whole = parts
    .filter((p) => p.type === "integer" || p.type === "group" || p.type === "compact" || p.type === "literal")
    .map((p) => p.value)
    .join("")
    .trim();
  const decimals = parts
    .filter((p) => p.type === "decimal" || p.type === "fraction")
    .map((p) => p.value)
    .join("");
  const full = `${sign}${parts.map((p) => p.value).join("")}`;

  const srText = hidden ? "Monto oculto" : `${type ? SR_PREFIX[type] : negative ? "menos " : ""}${parts.map((p) => p.value).join("")}`;

  return (
    <span
      data-slot="money"
      className={cn("whitespace-nowrap tabular-nums", showColor && type && COLOR[type], className)}
    >
      <span className="sr-only">{srText}</span>
      <span aria-hidden title={hidden ? undefined : full}>
        {size === "body" ? (
          hidden ? `${sign}${symbol} ${HIDDEN}` : full
        ) : (
          <>
            <span className={sizes.whole}>{sign}</span>
            <span className={sizes.minor}>{symbol}</span>
            <span className={sizes.whole}>{hidden ? HIDDEN : whole}</span>
            {!hidden && decimals && <span className={sizes.minor}>{decimals}</span>}
          </>
        )}
      </span>
    </span>
  );
}

export { Money };
export type { MoneyProps };
