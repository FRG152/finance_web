/**
 * Agrupa las categorías de gasto para graficar (guía §2.4): las primeras `max` (la API ya las
 * entrega de mayor a menor) y el resto en "Otros". Es solo agrupación visual, no cálculo de negocio.
 */
export type CategoryAmount = { categoryId: string; name: string; amount: number; share: number };
export type CategorySlice = CategoryAmount & { color: string };

export function groupCategories(categories: CategoryAmount[], max = 5): CategorySlice[] {
  const top = categories.slice(0, max).map((c, i) => ({ ...c, color: `var(--chart-${i + 1})` }));
  const rest = categories.slice(max);
  if (rest.length === 0) return top;
  return [
    ...top,
    {
      categoryId: "otros",
      name: "Otros",
      amount: rest.reduce((sum, c) => sum + c.amount, 0),
      share: Math.round(rest.reduce((sum, c) => sum + c.share, 0) * 10) / 10,
      color: "var(--chart-6)",
    },
  ];
}
