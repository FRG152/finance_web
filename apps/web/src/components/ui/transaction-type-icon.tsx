import type { TransactionType } from "@finance/shared";
import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Ícono de ingreso / gasto / transferencia (guía §3.2). Es decorativo: el texto para lectores
 * lo pone <Money type>. Siempre acompaña a un monto con signo.
 */
const CONFIG = {
  income: { icon: ArrowDownLeft, className: "bg-income-soft text-income" },
  expense: { icon: ArrowUpRight, className: "bg-expense-soft text-expense" },
  transfer: { icon: ArrowLeftRight, className: "bg-transfer-soft text-transfer" },
} as const;

function TransactionTypeIcon({ type, className }: { type: TransactionType; className?: string }) {
  const { icon: Icon, className: tone } = CONFIG[type];
  return (
    <span
      aria-hidden
      data-slot="transaction-type-icon"
      className={cn("flex size-9 shrink-0 items-center justify-center rounded-full", tone, className)}
    >
      <Icon className="size-4" />
    </span>
  );
}

export { TransactionTypeIcon };
