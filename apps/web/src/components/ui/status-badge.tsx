import type { BudgetStatus, GoalStatus, TransactionStatus } from "@finance/shared";
import {
  CalendarX,
  Check,
  CheckCheck,
  CircleAlert,
  CircleCheck,
  Clock,
  Pause,
  Target,
  TriangleAlert,
  Trophy,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Estados del glosario, definidos una sola vez (guía §4).
 * Ningún otro componente decide colores de estado: usa STATUS_TONE / STATUS_CONFIG de aquí.
 */
type Tone = "income" | "warning" | "expense" | "neutral" | "accent";

type StatusConfig = { label: string; icon: LucideIcon; tone: Tone };

const TRANSACTION_STATUS: Record<TransactionStatus, StatusConfig> = {
  pending: { label: "Pendiente", icon: Clock, tone: "warning" },
  cleared: { label: "Confirmada", icon: Check, tone: "neutral" },
  reconciled: { label: "Conciliada", icon: CheckCheck, tone: "income" },
};

const BUDGET_STATUS: Record<BudgetStatus, StatusConfig> = {
  on_track: { label: "En control", icon: CircleCheck, tone: "income" },
  warning: { label: "En riesgo", icon: TriangleAlert, tone: "warning" },
  exceeded: { label: "Excedido", icon: CircleAlert, tone: "expense" },
};

const GOAL_STATUS: Record<GoalStatus, StatusConfig> = {
  active: { label: "Activa", icon: Target, tone: "accent" },
  completed: { label: "Completada", icon: Trophy, tone: "income" },
  paused: { label: "Pausada", icon: Pause, tone: "neutral" },
  overdue: { label: "Vencida", icon: CalendarX, tone: "warning" },
};

/** Clases de badge (fondo suave + texto) por tono. */
const STATUS_TONE: Record<Tone, string> = {
  income: "bg-income-soft text-income",
  warning: "bg-warning-soft text-warning",
  expense: "bg-expense-soft text-expense",
  neutral: "bg-neutral-status-soft text-neutral-status",
  accent: "bg-accent-soft text-accent",
};

/** Clases de relleno de barra de progreso por tono (guía §4.2). */
const STATUS_BAR: Record<Tone, string> = {
  income: "bg-accent",
  warning: "bg-warning",
  expense: "bg-expense",
  neutral: "bg-neutral-status",
  accent: "bg-accent",
};

const STATUS_CONFIG = { transaction: TRANSACTION_STATUS, budget: BUDGET_STATUS, goal: GOAL_STATUS };

type StatusBadgeProps = (
  | { kind: "transaction"; status: TransactionStatus }
  | { kind: "budget"; status: BudgetStatus }
  | { kind: "goal"; status: GoalStatus }
) & { className?: string };

function getStatusConfig({ kind, status }: Pick<StatusBadgeProps, "kind" | "status">): StatusConfig {
  return (STATUS_CONFIG[kind] as Record<string, StatusConfig>)[status];
}

function StatusBadge(props: StatusBadgeProps) {
  const { label, icon: Icon, tone } = getStatusConfig(props);
  return (
    <span
      data-slot="status-badge"
      className={cn(
        "inline-flex items-center gap-1 rounded-sm px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        STATUS_TONE[tone],
        props.className,
      )}
    >
      <Icon aria-hidden className="size-3.5" />
      {label}
    </span>
  );
}

export { StatusBadge, getStatusConfig, STATUS_TONE, STATUS_BAR };
export type { StatusBadgeProps, Tone };
