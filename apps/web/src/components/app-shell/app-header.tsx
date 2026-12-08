"use client";

import { Wallet } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { PrivacyToggle } from "@/components/ui/privacy-toggle";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

import { getViewTitle, isActive, MAIN_NAV } from "./nav-items";
import { UserMenu } from "./user-menu";

/** Logo: el mismo de Inicio de sesión (§6.5). */
function Brand() {
  return (
    <Link href="/dashboard" className="flex shrink-0 items-center gap-2.5 rounded-full">
      <span className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
        <Wallet aria-hidden className="size-4" />
      </span>
      <span className="text-base font-semibold">Finance Web</span>
    </Link>
  );
}

/**
 * Navegación segmentada (§6.1). En tablet (md) solo íconos con tooltip; en escritorio (lg), ícono y texto.
 * El destino activo usa el acento (§2.2) y aria-current="page".
 */
function MainNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Principal">
      <ul className="flex items-center gap-1 rounded-full bg-muted p-1">
        {MAIN_NAV.map(({ href, label, icon: Icon }) => {
          const active = isActive(pathname, href);
          return (
            <li key={href}>
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Link
                      href={href}
                      aria-label={label}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex h-9 items-center justify-center gap-2 rounded-full px-2.5 text-sm font-medium transition-colors duration-150 motion-reduce:transition-none lg:px-4",
                        active
                          ? "bg-accent text-accent-foreground"
                          : "text-muted-foreground hover:bg-accent-soft hover:text-foreground",
                      )}
                    />
                  }
                >
                  <Icon aria-hidden className="size-5 lg:size-4" />
                  <span className="hidden lg:inline">{label}</span>
                </TooltipTrigger>
                <TooltipContent side="bottom" className="lg:hidden">
                  {label}
                </TooltipContent>
              </Tooltip>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/**
 * Barra superior (§6.1).
 * - md y más: tarjeta con logo, navegación segmentada, modo privado y avatar.
 * - Móvil: título de la vista, modo privado y avatar (la navegación va abajo).
 */
export function AppHeader() {
  const pathname = usePathname();

  return (
    <header className="px-4 pt-4 lg:px-8 lg:pt-6">
      <div className="mx-auto flex max-w-7xl items-center gap-3 md:rounded-xl md:bg-card md:p-3 md:shadow-card lg:gap-4">
        <div className="hidden md:block">
          <Brand />
        </div>
        <p className="truncate text-base font-medium md:hidden">{getViewTitle(pathname)}</p>

        <div className="hidden flex-1 justify-center md:flex">
          <MainNav />
        </div>

        <div className="ml-auto flex items-center gap-1 md:ml-0">
          {/* 44 px de área táctil en móvil (§8); 36 px desde md. */}
          <PrivacyToggle className="size-11 md:size-9" />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
