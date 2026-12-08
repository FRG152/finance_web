import { groupCategories, type CategoryAmount } from "@/components/charts/group-categories";
import { Money } from "@/components/ui/money";
import { formatPercent } from "@/lib/format";

/**
 * Gasto por categoría en barras horizontales (alternativa a la dona, guía §6.3).
 * No usa Recharts: es una lista con barras, ya accesible como texto, así que no necesita tabla aparte.
 */
function CategoryBarList({ categories, max = 5 }: { categories: CategoryAmount[]; max?: number }) {
  const slices = groupCategories(categories, max);
  const largest = Math.max(...slices.map((s) => s.share), 1);

  return (
    <ul aria-label="Gasto por categoría" className="space-y-3">
      {slices.map((s) => (
        <li key={s.categoryId} className="space-y-1.5">
          <div className="flex items-baseline gap-2 text-sm">
            <span className="min-w-0 flex-1 truncate">{s.name}</span>
            <span className="text-xs text-muted-foreground tabular-nums">{formatPercent(s.share)}</span>
            <Money cents={s.amount} className="font-medium" />
          </div>
          <div aria-hidden className="h-2 w-full overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full" style={{ width: `${(s.share / largest) * 100}%`, background: s.color }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export { CategoryBarList };
