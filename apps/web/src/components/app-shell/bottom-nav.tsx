"use client";

import { Ellipsis, Plus } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

import {
  isActive,
  MOBILE_MORE_NAV,
  MOBILE_NAV_END,
  MOBILE_NAV_START,
  QUICK_ADD_HREF,
  type NavItem,
} from "./nav-items";
import { LogoutItem, MenuNavLinks } from "./user-menu";

/** Estilo de cada destino de la barra: ícono arriba y texto abajo; área táctil de 56 px de alto. */
const itemClass =
  "flex min-h-14 flex-col items-center justify-center gap-1 rounded-md text-xs transition-colors duration-150 motion-reduce:transition-none";
const stateClass = (active: boolean) => (active ? "font-medium text-accent" : "text-muted-foreground hover:text-foreground");

function BottomNavLink({ item, pathname }: { item: NavItem; pathname: string }) {
  const { href, label, icon: Icon } = item;
  const active = isActive(pathname, href);
  return (
    <li>
      <Link href={href} aria-current={active ? "page" : undefined} className={cn(itemClass, stateClass(active))}>
        <Icon aria-hidden className="size-5" />
        {label}
      </Link>
    </li>
  );
}

/**
 * Navegación inferior fija en móvil (§6.1): Resumen, Transacciones, [+], Presupuestos y Más.
 * El [+] lleva a Transacciones mientras no existe el registro rápido.
 */
export function BottomNav() {
  const pathname = usePathname();
  const moreActive = MOBILE_MORE_NAV.some((item) => isActive(pathname, item.href));

  return (
    <nav
      aria-label="Principal"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card md:hidden"
      // Deja libre el área del indicador de inicio en iPhone (requiere viewport-fit=cover).
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className="grid grid-cols-5 items-center px-2">
        {MOBILE_NAV_START.map((item) => (
          <BottomNavLink key={item.href} item={item} pathname={pathname} />
        ))}

        <li className="flex justify-center">
          <Link
            href={QUICK_ADD_HREF}
            aria-label="Registrar transacción"
            className="-mt-6 flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-colors duration-150 hover:bg-primary/90 motion-reduce:transition-none"
          >
            <Plus aria-hidden className="size-6" />
          </Link>
        </li>

        {MOBILE_NAV_END.map((item) => (
          <BottomNavLink key={item.href} item={item} pathname={pathname} />
        ))}

        <li>
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-current={moreActive ? "page" : undefined}
              className={cn(itemClass, stateClass(moreActive), "w-full cursor-pointer")}
            >
              <Ellipsis aria-hidden className="size-5" />
              Más
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="end" sideOffset={8} className="w-56">
              <MenuNavLinks items={MOBILE_MORE_NAV} />
              <DropdownMenuSeparator />
              <LogoutItem />
            </DropdownMenuContent>
          </DropdownMenu>
        </li>
      </ul>
    </nav>
  );
}
