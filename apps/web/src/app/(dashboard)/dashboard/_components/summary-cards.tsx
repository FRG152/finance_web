"use client";

import {
  formatMoney,
  type BudgetStatus,
  type DashboardBudget,
  type DashboardRecentTransaction,
  type DashboardSummary,
} from "@finance/shared";
import { ChartArea, ChartPie, Landmark, PiggyBank, Receipt, Target, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { CategoryDonutChart } from "@/components/charts/category-donut-chart";
import { TrendAreaChart } from "@/components/charts/trend-area-chart";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Delta } from "@/components/ui/delta";
import { EmptyState } from "@/components/ui/empty-state";
import { Money } from "@/components/ui/money";
import { ProgressBar } from "@/components/ui/progress-bar";
import { StatCard } from "@/components/ui/stat-card";
import { getStatusConfig, StatusBadge } from "@/components/ui/status-badge";
import { TransactionTypeIcon } from "@/components/ui/transaction-type-icon";
import { formatLongDate, formatMonth, formatPercent, formatShortDate } from "@/lib/format";
import { usePrivacy } from "@/lib/privacy";

import { CardLink } from "./card-link";

/** Tamaño de cada tarjeta en la cuadrícula (guía §6.3). Lo comparte el esqueleto de carga. */
export const CARD_SPAN = {
  netWorth: "md:col-span-2 lg:col-span-1 lg:row-span-2",
  income: "",
  expenses: "",
  categories: "md:col-span-2",
  budgets: "md:col-span-2 lg:col-span-1",
  trend: "md:col-span-2",
  goals: "md:col-span-2 lg:col-span-1",
  recent: "md:col-span-2",
} as const;

/** Títulos exactos de las tarjetas (guía §6.3). */
export const CARD_TITLE = {
  netWorth: "Patrimonio neto",
  income: "Ingresos del mes",
  expenses: "Gastos del mes",
  categories: "¿A dónde se va tu dinero?",
  budgets: "Presupuestos",
  trend: "Tendencia del mes",
  goals: "Metas de ahorro",
  recent: "Movimientos recientes",
} as const;

const MAX_ACCOUNTS = 6;
const MAX_BUDGETS = 4;
const MAX_GOALS = 3;

/** Orden de presentación de presupuestos: primero los excedidos, luego en riesgo, luego en control. */
const BUDGET_ORDER: Record<BudgetStatus, number> = { exceeded: 0, warning: 1, on_track: 2 };

/** Acción secundaria de un vacío (guía §6.3: `Button variant="secondary"`), como enlace. */
function EmptyAction({ href, children }: { href: string; children: string }) {
  return (
    <Link href={href} className={buttonVariants({ variant: "secondary" })}>
      {children}
    </Link>
  );
}

/** Tarjeta con su título visible y un vacío dentro (guía §6.3, "Vacíos por tarjeta"). */
function EmptyCard({
  title,
  className,
  icon,
  emptyTitle,
  description,
  action,
}: {
  title: string;
  className?: string;
  icon: LucideIcon;
  emptyTitle: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <EmptyState icon={icon} title={emptyTitle} description={description} action={action} />
    </Card>
  );
}

/* 1. Patrimonio neto */
function NetWorthCard({ netWorth }: { netWorth: DashboardSummary["netWorth"] }) {
  if (netWorth.accounts.length === 0) {
    return (
      <EmptyCard
        title={CARD_TITLE.netWorth}
        className={CARD_SPAN.netWorth}
        icon={Landmark}
        emptyTitle="Aún no tienes cuentas"
        description="Agrega tu efectivo, tarjeta o cuenta de banco para ver tu patrimonio."
        action={<EmptyAction href="/cuentas">Agregar cuenta</EmptyAction>}
      />
    );
  }

  const shown = netWorth.accounts.slice(0, MAX_ACCOUNTS);
  const more = netWorth.accounts.length - shown.length;

  return (
    <StatCard
      title={CARD_TITLE.netWorth}
      className={CARD_SPAN.netWorth}
      cents={netWorth.total}
      size="display"
      action={<CardLink href="/cuentas">Ver cuentas</CardLink>}
      description={
        <span>
          Activos <Money cents={netWorth.assets} /> · Deudas <Money cents={netWorth.liabilities} />
        </span>
      }
    >
      <ul aria-label="Saldo por cuenta" className="divide-y divide-border text-sm">
        {shown.map((account) => (
          <li key={account.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
            <span className="min-w-0 truncate">{account.name}</span>
            <Money cents={account.balance} className="font-medium" />
          </li>
        ))}
        {more > 0 && (
          <li className="py-2.5 last:pb-0">
            <Link href="/cuentas" className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
              y {more} {more === 1 ? "cuenta más" : "cuentas más"}
            </Link>
          </li>
        )}
      </ul>
    </StatCard>
  );
}

/* 2 y 3. Ingresos y gastos del mes */
function CashFlowCards({ cashFlow }: { cashFlow: DashboardSummary["cashFlow"] }) {
  return (
    <>
      <StatCard
        title={CARD_TITLE.income}
        cents={cashFlow.totalIncome}
        delta={<Delta value={cashFlow.incomeChange} increaseIs="good" />}
      />
      <StatCard
        title={CARD_TITLE.expenses}
        cents={cashFlow.totalExpenses}
        delta={<Delta value={cashFlow.expensesChange} increaseIs="bad" />}
      />
    </>
  );
}

/* 4. ¿A dónde se va tu dinero? */
function CategoriesCard({ summary }: { summary: DashboardSummary }) {
  if (summary.expensesByCategory.length === 0) {
    return (
      <EmptyCard
        title={CARD_TITLE.categories}
        className={CARD_SPAN.categories}
        icon={ChartPie}
        emptyTitle="Aún no hay gastos este mes"
        description="Cuando registres un gasto verás aquí a dónde se va tu dinero."
      />
    );
  }
  return (
    <Card className={CARD_SPAN.categories}>
      <CardHeader>
        <CardTitle>{CARD_TITLE.categories}</CardTitle>
        <CardLink href="/reportes">Ver reportes</CardLink>
      </CardHeader>
      <CardContent>
        <CategoryDonutChart categories={summary.expensesByCategory} total={summary.cashFlow.totalExpenses} />
      </CardContent>
    </Card>
  );
}

/* 5. Presupuestos */
function sortBudgets(budgets: DashboardBudget[]) {
  // Array.prototype.sort es estable: dentro de cada estado se conserva el orden de la API.
  return [...budgets].sort((a, b) => BUDGET_ORDER[a.status] - BUDGET_ORDER[b.status]).slice(0, MAX_BUDGETS);
}

function BudgetsCard({ budgets }: { budgets: DashboardBudget[] }) {
  if (budgets.length === 0) {
    return (
      <EmptyCard
        title={CARD_TITLE.budgets}
        className={CARD_SPAN.budgets}
        icon={PiggyBank}
        emptyTitle="Aún no tienes presupuestos"
        description="Ponle un límite a una categoría para saber si vas bien."
        action={<EmptyAction href="/presupuestos">Crear presupuesto</EmptyAction>}
      />
    );
  }
  return (
    <Card className={CARD_SPAN.budgets}>
      <CardHeader>
        <CardTitle>{CARD_TITLE.budgets}</CardTitle>
        <CardLink href="/presupuestos" srSuffix="los presupuestos">
          Ver todos
        </CardLink>
      </CardHeader>
      <ul className="space-y-5">
        {sortBudgets(budgets).map((budget) => {
          const over = budget.remainingAmount < 0;
          return (
            <li key={budget.id} className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="min-w-0 truncate text-sm font-medium">{budget.categoryName}</span>
                <StatusBadge kind="budget" status={budget.status} />
              </div>
              <ProgressBar
                value={budget.usage}
                tone={getStatusConfig({ kind: "budget", status: budget.status }).tone}
                label={`Uso del presupuesto de ${budget.categoryName}`}
              />
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-muted-foreground">
                <span>
                  <Money cents={budget.spentAmount} /> de <Money cents={budget.budgetedAmount} />
                </span>
                {over ? (
                  <span className="text-expense">
                    Te pasaste por <Money cents={Math.abs(budget.remainingAmount)} />
                  </span>
                ) : (
                  <span>
                    Quedan <Money cents={budget.remainingAmount} />
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

/* 6. Tendencia del mes */
function TrendCard({ summary, today }: { summary: DashboardSummary; today: string | undefined }) {
  const { hidden } = usePrivacy();
  const { cashFlow, period, trend, currency } = summary;

  if (cashFlow.totalIncome === 0 && cashFlow.totalExpenses === 0) {
    return (
      <EmptyCard
        title={CARD_TITLE.trend}
        className={CARD_SPAN.trend}
        icon={ChartArea}
        emptyTitle="Sin movimientos este mes"
        description="Tus ingresos y gastos del mes aparecerán aquí."
      />
    );
  }

  const month = formatMonth(period.from);
  const chartSummary = hidden
    ? `Ingresos y gastos de ${month}. Los montos están ocultos.`
    : `En ${month} llevas ${formatMoney(cashFlow.totalIncome, currency)} de ingresos y ${formatMoney(cashFlow.totalExpenses, currency)} de gastos.`;

  return (
    <Card className={CARD_SPAN.trend}>
      <CardHeader>
        <CardTitle>{CARD_TITLE.trend}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-xs text-muted-foreground">
          Balance del mes <Money cents={cashFlow.netBalance} className="font-medium text-foreground" />
          {" · "}
          {cashFlow.savingsRate === null ? (
            "Sin ingresos este mes"
          ) : (
            <>
              Tasa de ahorro <span className="font-medium text-foreground tabular-nums">{formatPercent(cashFlow.savingsRate)}</span>
            </>
          )}
        </p>
        {/* Hasta conocer "hoy" (después del prerender) se dibuja el periodo hasta su último día. */}
        <TrendAreaChart points={trend} lastDate={today ?? period.to} summary={chartSummary} />
      </CardContent>
    </Card>
  );
}

/* 7. Metas de ahorro */
function GoalsCard({ goals }: { goals: DashboardSummary["goals"] }) {
  if (goals.length === 0) {
    return (
      <EmptyCard
        title={CARD_TITLE.goals}
        className={CARD_SPAN.goals}
        icon={Target}
        emptyTitle="Aún no tienes metas de ahorro"
        description="Define cuánto quieres ahorrar y para cuándo."
        action={<EmptyAction href="/metas">Crear meta</EmptyAction>}
      />
    );
  }
  return (
    <Card className={CARD_SPAN.goals}>
      <CardHeader>
        <CardTitle>{CARD_TITLE.goals}</CardTitle>
        <CardLink href="/metas" srSuffix="las metas">
          Ver todas
        </CardLink>
      </CardHeader>
      <ul className="space-y-5">
        {goals.slice(0, MAX_GOALS).map((goal) => (
          <li key={goal.id} className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="min-w-0 truncate text-sm font-medium">{goal.name}</span>
              <StatusBadge kind="goal" status={goal.status} />
            </div>
            <ProgressBar
              value={goal.progress}
              tone={getStatusConfig({ kind: "goal", status: goal.status }).tone}
              label={`Progreso de la meta ${goal.name}`}
            />
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-muted-foreground">
              <span>
                <Money cents={goal.savedAmount} /> de <Money cents={goal.targetAmount} />
              </span>
              {goal.deadline && <span>Para el {formatLongDate(goal.deadline)}</span>}
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

/* 8. Movimientos recientes */
function transactionTitle(tx: DashboardRecentTransaction) {
  if (tx.description) return tx.description;
  if (tx.type === "transfer") return "Transferencia";
  return tx.categoryName ?? "Sin descripción";
}

function transactionSubtitle(tx: DashboardRecentTransaction) {
  if (tx.type === "transfer") return `${tx.accountName} → ${tx.toAccountName ?? ""}`;
  return `${tx.categoryName ?? "Sin categorizar"} · ${formatShortDate(tx.date)}`;
}

function RecentTransactionsCard({ transactions }: { transactions: DashboardRecentTransaction[] }) {
  if (transactions.length === 0) {
    return (
      <EmptyCard
        title={CARD_TITLE.recent}
        className={CARD_SPAN.recent}
        icon={Receipt}
        emptyTitle="Aún no hay movimientos"
        description="Registra tu primer gasto para empezar."
        // El registro rápido aún no existe: lleva al mismo destino que el [+] de la navegación.
        action={<EmptyAction href="/transacciones">Registrar gasto</EmptyAction>}
      />
    );
  }
  return (
    <Card className={CARD_SPAN.recent}>
      <CardHeader>
        <CardTitle>{CARD_TITLE.recent}</CardTitle>
        <CardLink href="/transacciones" srSuffix="las transacciones">
          Ver todas
        </CardLink>
      </CardHeader>
      <ul className="divide-y divide-border">
        {transactions.map((tx) => (
          <li key={tx.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
            <TransactionTypeIcon type={tx.type} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{transactionTitle(tx)}</p>
              <p className="truncate text-xs text-muted-foreground">{transactionSubtitle(tx)}</p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1 md:flex-row md:items-center md:gap-2">
              <Money cents={tx.amount} type={tx.type} className="text-sm font-medium" />
              {tx.status === "pending" && <StatusBadge kind="transaction" status="pending" />}
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

/** Las 8 tarjetas del Resumen, en el orden de la guía (también es el orden de tabulación). */
export function SummaryCards({ summary, today }: { summary: DashboardSummary; today: string | undefined }) {
  return (
    <>
      <NetWorthCard netWorth={summary.netWorth} />
      <CashFlowCards cashFlow={summary.cashFlow} />
      <CategoriesCard summary={summary} />
      <BudgetsCard budgets={summary.budgets} />
      <TrendCard summary={summary} today={today} />
      <GoalsCard goals={summary.goals} />
      <RecentTransactionsCard transactions={summary.recentTransactions} />
    </>
  );
}
