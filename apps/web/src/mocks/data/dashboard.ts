import type {
  AccountType,
  BudgetStatus,
  DashboardBudget,
  DashboardCategoryExpense,
  DashboardGoal,
  DashboardRecentTransaction,
  DashboardSummary,
  DashboardTrendPoint,
  GoalStatus,
  TransactionStatus,
} from "@finance/shared";

// Datos ficticios del Resumen (C-20) para los mocks (D-001).
// Este archivo hace las veces del backend: los totales se calculan aquí con las fórmulas de
// glosario.md para que sean coherentes entre sí. La UI nunca hace estos cálculos.
// Periodo: mes en curso (D-014), con inicio de mes financiero el día 1.

const CURRENCY = "MXN"; // D-003
const ALERT_THRESHOLD = 80; // umbral de alerta de presupuestos (%)

// ---------- Fechas ----------

function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Periodo del mes en curso: del día 1 al último día del mes de `today`. */
function currentMonth(today: Date) {
  const from = new Date(today.getFullYear(), today.getMonth(), 1);
  const to = new Date(today.getFullYear(), today.getMonth() + 1, 0);
  return { from, to };
}

/** Cada día del periodo como `YYYY-MM-DD`. */
function daysOf(from: Date, to: Date): string[] {
  const days: string[] = [];
  for (let d = new Date(from); d <= to; d.setDate(d.getDate() + 1)) {
    days.push(toIsoDate(d));
  }
  return days;
}

/** Fecha `daysAgo` días antes de hoy, sin salir del mes en curso. */
function dayInMonth(today: Date, daysAgo: number): string {
  const day = Math.max(1, today.getDate() - daysAgo);
  return toIsoDate(new Date(today.getFullYear(), today.getMonth(), day));
}

function addDays(today: Date, days: number): string {
  return toIsoDate(new Date(today.getFullYear(), today.getMonth(), today.getDate() + days));
}

// ---------- Fórmulas del glosario ----------

/** Porcentaje con 1 decimal (12.5 = 12.5 %). */
function percent(part: number, whole: number): number {
  return Math.round((part / whole) * 1000) / 10;
}

function sum(values: number[]): number {
  return values.reduce((total, value) => total + value, 0);
}

function budgetStatus(usage: number): BudgetStatus {
  if (usage > 100) return "exceeded";
  if (usage >= ALERT_THRESHOLD) return "warning";
  return "on_track";
}

// ---------- Datos del usuario de demostración ----------

const ACCOUNTS: { id: string; name: string; type: AccountType; balance: number }[] = [
  { id: "acc_cash", name: "Efectivo", type: "cash", balance: 185_000 },
  { id: "acc_bbva", name: "BBVA Nómina", type: "bank", balance: 4_823_055 },
  { id: "acc_card", name: "Tarjeta Oro", type: "credit_card", balance: -784_520 },
  { id: "acc_savings", name: "Ahorro Nu", type: "savings", balance: 8_500_000 },
  { id: "acc_invest", name: "Inversiones GBM", type: "investment", balance: 1_234_567_890 },
  { id: "acc_wallet", name: "Mercado Pago", type: "digital_wallet", balance: 124_080 },
];

const CATEGORIES: { id: string; name: string }[] = [
  { id: "cat_salary", name: "Salario" },
  { id: "cat_freelance", name: "Trabajo independiente" },
  { id: "cat_housing", name: "Vivienda" },
  { id: "cat_groceries", name: "Supermercado" },
  { id: "cat_restaurants", name: "Restaurantes" },
  { id: "cat_transport", name: "Transporte" },
  { id: "cat_utilities", name: "Servicios" },
  { id: "cat_entertainment", name: "Entretenimiento" },
  { id: "cat_health", name: "Salud" },
  { id: "cat_shopping", name: "Compras" },
  { id: "cat_education", name: "Educación" },
  { id: "cat_pets", name: "Mascotas" },
];

interface MockTransaction {
  id: string;
  type: "income" | "expense" | "transfer";
  amount: number; // centavos, siempre positivo
  daysAgo: number; // días antes de hoy (se recorta al día 1 del mes)
  description: string | null;
  categoryId: string | null; // null en transferencias y en gastos sin categorizar
  accountId: string;
  toAccountId: string | null;
  status: TransactionStatus;
}

// Movimientos del mes, del más antiguo al más reciente.
const TRANSACTIONS: MockTransaction[] = [
  { id: "txn_01", type: "expense", amount: 1_200_000, daysAgo: 27, description: "Renta del departamento", categoryId: "cat_housing", accountId: "acc_bbva", toAccountId: null, status: "reconciled" },
  { id: "txn_02", type: "income", amount: 1_850_000, daysAgo: 26, description: "Nómina primera quincena", categoryId: "cat_salary", accountId: "acc_bbva", toAccountId: null, status: "reconciled" },
  { id: "txn_03", type: "expense", amount: 185_040, daysAgo: 25, description: "Súper semanal", categoryId: "cat_groceries", accountId: "acc_card", toAccountId: null, status: "reconciled" },
  { id: "txn_04", type: "expense", amount: 54_000, daysAgo: 24, description: "Recibo de luz", categoryId: "cat_utilities", accountId: "acc_bbva", toAccountId: null, status: "cleared" },
  { id: "txn_05", type: "expense", amount: 59_900, daysAgo: 23, description: "Internet", categoryId: "cat_utilities", accountId: "acc_card", toAccountId: null, status: "cleared" },
  { id: "txn_06", type: "expense", amount: 64_000, daysAgo: 22, description: "Cena con amigos", categoryId: "cat_restaurants", accountId: "acc_card", toAccountId: null, status: "cleared" },
  { id: "txn_07", type: "expense", amount: 85_000, daysAgo: 21, description: "Gasolina", categoryId: "cat_transport", accountId: "acc_card", toAccountId: null, status: "cleared" },
  { id: "txn_08", type: "transfer", amount: 300_000, daysAgo: 20, description: "Apartado para el fondo de emergencia", categoryId: null, accountId: "acc_bbva", toAccountId: "acc_savings", status: "cleared" },
  { id: "txn_09", type: "expense", amount: 21_900, daysAgo: 19, description: "Suscripción de streaming", categoryId: "cat_entertainment", accountId: "acc_card", toAccountId: null, status: "cleared" },
  { id: "txn_10", type: "expense", amount: 115_000, daysAgo: 18, description: "Consulta médica", categoryId: "cat_health", accountId: "acc_bbva", toAccountId: null, status: "cleared" },
  { id: "txn_11", type: "expense", amount: 212_075, daysAgo: 17, description: "Súper quincenal", categoryId: "cat_groceries", accountId: "acc_card", toAccountId: null, status: "cleared" },
  { id: "txn_12", type: "expense", amount: 34_900, daysAgo: 16, description: "Plan de teléfono", categoryId: "cat_utilities", accountId: "acc_bbva", toAccountId: null, status: "cleared" },
  { id: "txn_13", type: "expense", amount: 128_050, daysAgo: 15, description: "Comida de cumpleaños", categoryId: "cat_restaurants", accountId: "acc_card", toAccountId: null, status: "cleared" },
  { id: "txn_14", type: "income", amount: 1_850_000, daysAgo: 13, description: "Nómina segunda quincena", categoryId: "cat_salary", accountId: "acc_bbva", toAccountId: null, status: "cleared" },
  { id: "txn_15", type: "expense", amount: 149_900, daysAgo: 12, description: "Curso en línea", categoryId: "cat_education", accountId: "acc_card", toAccountId: null, status: "cleared" },
  { id: "txn_16", type: "expense", amount: 32_000, daysAgo: 11, description: "Viajes en taxi", categoryId: "cat_transport", accountId: "acc_wallet", toAccountId: null, status: "cleared" },
  { id: "txn_17", type: "expense", amount: 234_900, daysAgo: 10, description: "Tenis para correr", categoryId: "cat_shopping", accountId: "acc_card", toAccountId: null, status: "cleared" },
  { id: "txn_18", type: "expense", amount: 62_000, daysAgo: 9, description: "Alimento y veterinario", categoryId: "cat_pets", accountId: "acc_card", toAccountId: null, status: "cleared" },
  { id: "txn_19", type: "expense", amount: 78_000, daysAgo: 8, description: "Concierto", categoryId: "cat_entertainment", accountId: "acc_card", toAccountId: null, status: "cleared" },
  { id: "txn_20", type: "expense", amount: 98_030, daysAgo: 6, description: "Mercado del fin de semana", categoryId: "cat_groceries", accountId: "acc_cash", toAccountId: null, status: "cleared" },
  { id: "txn_21", type: "expense", amount: 18_990, daysAgo: 5, description: "Recarga de tarjeta de transporte", categoryId: "cat_transport", accountId: "acc_wallet", toAccountId: null, status: "cleared" },
  { id: "txn_22", type: "income", amount: 680_000, daysAgo: 3, description: "Proyecto de diseño web", categoryId: "cat_freelance", accountId: "acc_bbva", toAccountId: null, status: "cleared" },
  { id: "txn_23", type: "transfer", amount: 500_000, daysAgo: 2, description: "Pago de tarjeta", categoryId: null, accountId: "acc_bbva", toAccountId: "acc_card", status: "cleared" },
  { id: "txn_24", type: "expense", amount: 45_500, daysAgo: 1, description: "Tacos al pastor", categoryId: "cat_restaurants", accountId: "acc_card", toAccountId: null, status: "pending" },
  { id: "txn_25", type: "expense", amount: 12_000, daysAgo: 0, description: null, categoryId: null, accountId: "acc_cash", toAccountId: null, status: "pending" },
];

const BUDGETS: { id: string; categoryId: string; budgetedAmount: number }[] = [
  { id: "bud_groceries", categoryId: "cat_groceries", budgetedAmount: 600_000 }, // ~82 % → warning
  { id: "bud_restaurants", categoryId: "cat_restaurants", budgetedAmount: 200_000 }, // ~119 % → exceeded
  { id: "bud_transport", categoryId: "cat_transport", budgetedAmount: 250_000 }, // ~54 % → on_track
  { id: "bud_utilities", categoryId: "cat_utilities", budgetedAmount: 200_000 }, // ~74 % → on_track
  { id: "bud_entertainment", categoryId: "cat_entertainment", budgetedAmount: 100_000 }, // ~100 % → warning
];

// Totales del mes anterior, para calcular la variación (incomeChange y expensesChange).
const PREVIOUS_PERIOD = { totalIncome: 4_120_000, totalExpenses: 3_145_000 };

const UNCATEGORIZED = { id: "uncategorized", name: "Sin categorizar" };

// ---------- Construcción del resumen ----------

const accountName = (id: string) => ACCOUNTS.find((a) => a.id === id)?.name ?? id;
const categoryName = (id: string | null) =>
  id === null ? null : (CATEGORIES.find((c) => c.id === id)?.name ?? null);

/** Resumen "normal" del usuario de demostración para el mes en curso. */
export function buildDemoDashboardSummary(today: Date = new Date()): DashboardSummary {
  const { from, to } = currentMonth(today);
  const transactions = TRANSACTIONS.map((t, index) => ({
    ...t,
    index,
    date: dayInMonth(today, t.daysAgo),
  }));
  const incomes = transactions.filter((t) => t.type === "income");
  const expenses = transactions.filter((t) => t.type === "expense");

  // Patrimonio neto = Activos − Pasivos
  const assets = sum(ACCOUNTS.filter((a) => a.balance > 0).map((a) => a.balance));
  const liabilities = -sum(ACCOUNTS.filter((a) => a.balance < 0).map((a) => a.balance));

  // Flujo del periodo (las transferencias no cuentan)
  const totalIncome = sum(incomes.map((t) => t.amount));
  const totalExpenses = sum(expenses.map((t) => t.amount));
  const netBalance = totalIncome - totalExpenses;

  // Gasto por categoría, de mayor a menor
  const spentByCategory = new Map<string, number>();
  for (const t of expenses) {
    const key = t.categoryId ?? UNCATEGORIZED.id;
    spentByCategory.set(key, (spentByCategory.get(key) ?? 0) + t.amount);
  }
  const expensesByCategory: DashboardCategoryExpense[] = [...spentByCategory.entries()]
    .map(([categoryId, amount]) => ({
      categoryId,
      name: categoryName(categoryId) ?? UNCATEGORIZED.name,
      color: null, // el color lo decide la UI por posición estable (sistema de diseño §2.4)
      amount,
      share: percent(amount, totalExpenses),
    }))
    .sort((a, b) => b.amount - a.amount || a.name.localeCompare(b.name));

  // Presupuestos: Restante = Presupuestado − Gastado; Uso = Gastado / Presupuestado × 100
  const budgets: DashboardBudget[] = BUDGETS.map((b) => {
    const spentAmount = spentByCategory.get(b.categoryId) ?? 0;
    const usage = percent(spentAmount, b.budgetedAmount);
    return {
      id: b.id,
      categoryName: categoryName(b.categoryId) ?? UNCATEGORIZED.name,
      budgetedAmount: b.budgetedAmount,
      spentAmount,
      remainingAmount: b.budgetedAmount - spentAmount,
      usage,
      status: budgetStatus(usage),
    };
  });

  // Tendencia: un punto por día del periodo
  const trend: DashboardTrendPoint[] = daysOf(from, to).map((date) => ({
    date,
    income: sum(incomes.filter((t) => t.date === date).map((t) => t.amount)),
    expenses: sum(expenses.filter((t) => t.date === date).map((t) => t.amount)),
  }));

  // Metas: Progreso = Ahorrado / Objetivo × 100
  const goalsData: { id: string; name: string; targetAmount: number; savedAmount: number; deadline: string | null; status: GoalStatus }[] = [
    { id: "goal_emergency", name: "Fondo de emergencia", targetAmount: 12_000_000, savedAmount: 8_500_000, deadline: addDays(today, 180), status: "active" },
    { id: "goal_trip", name: "Viaje a Oaxaca", targetAmount: 2_500_000, savedAmount: 2_500_000, deadline: addDays(today, 30), status: "completed" },
    { id: "goal_laptop", name: "Laptop nueva", targetAmount: 3_000_000, savedAmount: 1_250_000, deadline: addDays(today, -10), status: "overdue" },
  ];
  const goals: DashboardGoal[] = goalsData.map((g) => ({
    ...g,
    progress: percent(g.savedAmount, g.targetAmount),
  }));

  // Las 5 transacciones más recientes
  const recentTransactions: DashboardRecentTransaction[] = [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date) || b.index - a.index)
    .slice(0, 5)
    .map((t) => ({
      id: t.id,
      type: t.type,
      amount: t.amount,
      date: t.date,
      description: t.description,
      categoryName: categoryName(t.categoryId),
      accountName: accountName(t.accountId),
      toAccountName: t.toAccountId ? accountName(t.toAccountId) : null,
      status: t.status,
    }));

  return {
    period: { from: toIsoDate(from), to: toIsoDate(to) },
    currency: CURRENCY,
    netWorth: {
      total: assets - liabilities,
      assets,
      liabilities,
      accounts: ACCOUNTS.map((a) => ({ ...a })),
    },
    cashFlow: {
      totalIncome,
      totalExpenses,
      netBalance,
      savingsRate: totalIncome > 0 ? percent(netBalance, totalIncome) : null,
      incomeChange: percent(totalIncome - PREVIOUS_PERIOD.totalIncome, PREVIOUS_PERIOD.totalIncome),
      expensesChange: percent(
        totalExpenses - PREVIOUS_PERIOD.totalExpenses,
        PREVIOUS_PERIOD.totalExpenses,
      ),
    },
    expensesByCategory,
    budgets,
    trend,
    goals,
    recentTransactions,
  };
}

/** Resumen "vacío": usuario recién creado (C-30), sin cuentas ni movimientos. */
export function buildEmptyDashboardSummary(today: Date = new Date()): DashboardSummary {
  const { from, to } = currentMonth(today);
  return {
    period: { from: toIsoDate(from), to: toIsoDate(to) },
    currency: CURRENCY,
    netWorth: { total: 0, assets: 0, liabilities: 0, accounts: [] },
    cashFlow: {
      totalIncome: 0,
      totalExpenses: 0,
      netBalance: 0,
      savingsRate: null,
      incomeChange: null,
      expensesChange: null,
    },
    expensesByCategory: [],
    budgets: [],
    // Un punto por día del periodo (contrato C-20), todos en cero.
    trend: daysOf(from, to).map((date) => ({ date, income: 0, expenses: 0 })),
    goals: [],
    recentTransactions: [],
  };
}
