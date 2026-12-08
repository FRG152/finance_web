import { z } from 'zod';
import {
  ACCOUNT_TYPES,
  BUDGET_STATUSES,
  GOAL_STATUSES,
  TRANSACTION_STATUSES,
  TRANSACTION_TYPES,
} from '../enums.js';

// Resumen (contrato C-20: GET /api/dashboard/summary). Ver docs/plan/contratos-api.md.
// Todo lo calcula el backend con las fórmulas de glosario.md; el frontend solo lo muestra.
// Montos: enteros en centavos. Porcentajes: número con 1 decimal (12.5 = 12.5 %).

/** Fecha de calendario `YYYY-MM-DD`. */
const dateSchema = z.iso.date();

/** Monto en centavos; puede ser negativo (saldos, balance del periodo, restante). */
const centsSchema = z.number().int();

/** Monto en centavos, cero o positivo (totales, montos presupuestados, ahorrado). */
const nonNegativeCentsSchema = z.number().int().nonnegative();

/** Porcentaje con 1 decimal. Puede pasar de 100 (uso de presupuesto) o ser negativo (variación). */
const percentSchema = z.number();

export const dashboardAccountSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  type: z.enum(ACCOUNT_TYPES),
  balance: centsSchema,
});

export const dashboardCategoryExpenseSchema = z.object({
  categoryId: z.string().min(1),
  name: z.string(),
  color: z.string().nullable(),
  amount: z.number().int().positive(),
  share: percentSchema, // Gasto de la categoría / Total de gastos × 100
});

export const dashboardBudgetSchema = z.object({
  id: z.string().min(1),
  categoryName: z.string(),
  budgetedAmount: nonNegativeCentsSchema,
  spentAmount: nonNegativeCentsSchema,
  remainingAmount: centsSchema, // negativo si hay sobregasto
  usage: percentSchema, // Gastado / Presupuestado × 100
  status: z.enum(BUDGET_STATUSES),
});

export const dashboardTrendPointSchema = z.object({
  date: dateSchema,
  income: nonNegativeCentsSchema,
  expenses: nonNegativeCentsSchema,
});

export const dashboardGoalSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  targetAmount: z.number().int().positive(),
  savedAmount: nonNegativeCentsSchema,
  progress: percentSchema, // Ahorrado / Monto objetivo × 100
  deadline: dateSchema.nullable(),
  status: z.enum(GOAL_STATUSES),
});

export const dashboardRecentTransactionSchema = z.object({
  id: z.string().min(1),
  type: z.enum(TRANSACTION_TYPES),
  amount: z.number().int().positive(), // siempre positivo; el type define el signo
  date: dateSchema,
  description: z.string().nullable(),
  categoryName: z.string().nullable(),
  accountName: z.string(),
  toAccountName: z.string().nullable(), // solo transferencias
  status: z.enum(TRANSACTION_STATUSES),
});

/** Respuesta de `GET /api/dashboard/summary` (C-20). */
export const dashboardSummarySchema = z.object({
  period: z.object({ from: dateSchema, to: dateSchema }),
  currency: z.string().regex(/^[A-Z]{3}$/), // ISO 4217
  netWorth: z.object({
    total: centsSchema, // Activos − Pasivos
    assets: nonNegativeCentsSchema, // suma de saldos positivos
    liabilities: nonNegativeCentsSchema, // deudas, en positivo
    accounts: z.array(dashboardAccountSchema),
  }),
  cashFlow: z.object({
    totalIncome: nonNegativeCentsSchema,
    totalExpenses: nonNegativeCentsSchema,
    netBalance: centsSchema, // Ingresos − Gastos
    savingsRate: percentSchema.nullable(), // null si no hubo ingresos
    incomeChange: percentSchema.nullable(), // % vs periodo anterior; null sin datos previos
    expensesChange: percentSchema.nullable(),
  }),
  expensesByCategory: z.array(dashboardCategoryExpenseSchema), // de mayor a menor
  budgets: z.array(dashboardBudgetSchema),
  trend: z.array(dashboardTrendPointSchema), // un punto por día del periodo
  goals: z.array(dashboardGoalSchema),
  recentTransactions: z.array(dashboardRecentTransactionSchema), // las 5 más recientes
});

export type DashboardAccount = z.infer<typeof dashboardAccountSchema>;
export type DashboardCategoryExpense = z.infer<typeof dashboardCategoryExpenseSchema>;
export type DashboardBudget = z.infer<typeof dashboardBudgetSchema>;
export type DashboardTrendPoint = z.infer<typeof dashboardTrendPointSchema>;
export type DashboardGoal = z.infer<typeof dashboardGoalSchema>;
export type DashboardRecentTransaction = z.infer<typeof dashboardRecentTransactionSchema>;
export type DashboardSummary = z.infer<typeof dashboardSummarySchema>;
