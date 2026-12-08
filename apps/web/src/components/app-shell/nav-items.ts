import {
  ArrowLeftRight,
  ChartColumn,
  House,
  Landmark,
  PiggyBank,
  Repeat,
  Settings,
  Tags,
  Target,
  type LucideIcon,
} from "lucide-react";

// Destinos de la app (guía §6.1). Los textos siguen el glosario.

export type NavItem = { href: string; label: string; icon: LucideIcon };

const ITEMS = {
  dashboard: { href: "/dashboard", label: "Resumen", icon: House },
  transactions: { href: "/transacciones", label: "Transacciones", icon: ArrowLeftRight },
  budgets: { href: "/presupuestos", label: "Presupuestos", icon: PiggyBank },
  goals: { href: "/metas", label: "Metas", icon: Target },
  reports: { href: "/reportes", label: "Reportes", icon: ChartColumn },
  accounts: { href: "/cuentas", label: "Cuentas", icon: Landmark },
  categories: { href: "/categorias", label: "Categorías", icon: Tags },
  recurring: { href: "/recurrentes", label: "Recurrentes", icon: Repeat },
  settings: { href: "/ajustes", label: "Ajustes", icon: Settings },
} satisfies Record<string, NavItem>;

/** Navegación principal (escritorio y tablet): 5 destinos. */
export const MAIN_NAV: NavItem[] = [ITEMS.dashboard, ITEMS.transactions, ITEMS.budgets, ITEMS.goals, ITEMS.reports];

/** Menú del avatar: el resto de destinos. */
export const ACCOUNT_NAV: NavItem[] = [ITEMS.accounts, ITEMS.categories, ITEMS.recurring, ITEMS.settings];

/** Navegación inferior en móvil, a los lados del [+]. */
export const MOBILE_NAV_START: NavItem[] = [ITEMS.dashboard, ITEMS.transactions];
export const MOBILE_NAV_END: NavItem[] = [ITEMS.budgets];

/** Destinos de "Más" en móvil: los que no están en la barra inferior. */
export const MOBILE_MORE_NAV: NavItem[] = [ITEMS.goals, ITEMS.reports, ...ACCOUNT_NAV];

/** Destino al que lleva el [+] mientras no existe el registro rápido. */
export const QUICK_ADD_HREF = "/transacciones";

const ALL_ITEMS: NavItem[] = Object.values(ITEMS);

export function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Título de la vista para la barra superior en móvil. */
export function getViewTitle(pathname: string) {
  return ALL_ITEMS.find((item) => isActive(pathname, item.href))?.label ?? "Finance Web";
}
