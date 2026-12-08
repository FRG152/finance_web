"use client";

import { LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuLinkItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLogout, useMe } from "@/lib/session";
import { cn } from "@/lib/utils";

import { ACCOUNT_NAV, isActive, type NavItem } from "./nav-items";

/** Filas de menú: 44 px de alto en móvil (guía §8), compactas desde md. */
const MENU_ROW = "min-h-11 cursor-pointer gap-2.5 md:min-h-0";

/** Inicial del nombre para el avatar. */
function initialOf(name: string) {
  return name.trim().charAt(0).toUpperCase() || "?";
}

/** Enlaces de navegación dentro de un menú, con el destino actual marcado. */
export function MenuNavLinks({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  return items.map(({ href, label, icon: Icon }) => {
    const active = isActive(pathname, href);
    return (
      <DropdownMenuLinkItem
        key={href}
        render={<Link href={href} />}
        aria-current={active ? "page" : undefined}
        className={cn(MENU_ROW, active && "font-medium text-accent")}
      >
        <Icon aria-hidden />
        {label}
      </DropdownMenuLinkItem>
    );
  });
}

/** Opción "Cerrar sesión" (C-32). Al terminar lleva a Inicio de sesión. */
export function LogoutItem() {
  const logout = useLogout();
  return (
    <DropdownMenuItem className={MENU_ROW} disabled={logout.isPending} onClick={() => logout.mutate()}>
      <LogOut aria-hidden />
      Cerrar sesión
    </DropdownMenuItem>
  );
}

/** Avatar con el menú del usuario: nombre, correo, destinos secundarios y Cerrar sesión. */
export function UserMenu() {
  const { data: user } = useMe();
  if (!user) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Menú de ${user.name}`}
        className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-accent-soft md:size-9 text-sm font-medium text-accent transition-colors duration-150 motion-reduce:transition-none"
      >
        <span aria-hidden>{initialOf(user.name)}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-64">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="space-y-0.5">
            <span className="block truncate text-sm font-medium text-foreground">{user.name}</span>
            <span className="block truncate font-normal">{user.email}</span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <MenuNavLinks items={ACCOUNT_NAV} />
        <DropdownMenuSeparator />
        <LogoutItem />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
