// Valores definidos en glosario.md. Mantener sincronizado con apps/api/prisma/schema.prisma.

export const TRANSACTION_TYPES = ['income', 'expense', 'transfer'] as const;
export type TransactionType = (typeof TRANSACTION_TYPES)[number];

export const ACCOUNT_TYPES = [
  'cash',
  'bank',
  'credit_card',
  'savings',
  'investment',
  'digital_wallet',
] as const;
export type AccountType = (typeof ACCOUNT_TYPES)[number];

export const CATEGORY_KINDS = ['income', 'expense'] as const;
export type CategoryKind = (typeof CATEGORY_KINDS)[number];

export const TRANSACTION_STATUSES = ['pending', 'cleared', 'reconciled'] as const;
export type TransactionStatus = (typeof TRANSACTION_STATUSES)[number];

export const FREQUENCIES = ['daily', 'weekly', 'biweekly', 'monthly', 'yearly'] as const;
export type Frequency = (typeof FREQUENCIES)[number];

export const BUDGET_STATUSES = ['on_track', 'warning', 'exceeded'] as const;
export type BudgetStatus = (typeof BUDGET_STATUSES)[number];

export const GOAL_STATUSES = ['active', 'completed', 'paused', 'overdue'] as const;
export type GoalStatus = (typeof GOAL_STATUSES)[number];
