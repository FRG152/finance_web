import { AppHeader } from "@/components/app-shell/app-header";
import { BottomNav } from "@/components/app-shell/bottom-nav";

import { SessionGate } from "./session-gate";

/**
 * Layout de la app (guía §6.1): barra superior, contenido en max-w-7xl y, en móvil, navegación inferior.
 * SessionGate exige sesión (C-33) antes de mostrar cualquier vista.
 */
export default function DashboardLayout({ children }: LayoutProps<"/">) {
  return (
    <SessionGate>
      <div className="flex flex-1 flex-col">
        <AppHeader />
        {/* pb-28 en móvil deja libre el contenido bajo la navegación inferior fija. */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-5 pb-28 md:pb-6 lg:px-8 lg:pt-6">{children}</main>
        <BottomNav />
      </div>
    </SessionGate>
  );
}
