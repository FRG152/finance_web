import { ChartPie, ShieldCheck, Target, Wallet } from "lucide-react";

/**
 * Layout de Inicio de sesión y Crear usuario.
 * Diseño: docs/diseno/sistema-de-diseno.md §6.5 (Autenticación).
 * Móvil: marca arriba y tarjeta del formulario. Escritorio (lg): panel de marca violeta + formulario.
 */
const HIGHLIGHTS = [
  { icon: Wallet, text: "Registra un gasto en segundos" },
  { icon: ChartPie, text: "Mira a dónde se va tu dinero" },
  { icon: Target, text: "Cumple tus presupuestos y metas" },
] as const;

function Brand({ inverted = false }: { inverted?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <span
        className={
          inverted
            ? "flex size-9 items-center justify-center rounded-full bg-accent-foreground text-accent"
            : "flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground"
        }
      >
        <Wallet aria-hidden className="size-4" />
      </span>
      <span className="text-base font-semibold">Finance Web</span>
    </div>
  );
}

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex flex-1 lg:grid lg:grid-cols-2 lg:gap-5 lg:p-5">
      <aside className="hidden flex-col justify-between rounded-xl bg-accent p-10 text-accent-foreground lg:flex">
        <Brand inverted />
        <div className="max-w-md space-y-8">
          <p className="text-4xl font-medium tracking-tight text-balance">
            Controla, visualiza y da seguimiento a tu dinero.
          </p>
          <ul className="space-y-3">
            {HIGHLIGHTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-sm">
                <span className="flex size-8 items-center justify-center rounded-full bg-accent-foreground/15">
                  <Icon aria-hidden className="size-4" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="flex items-center gap-2 text-xs">
          <ShieldCheck aria-hidden className="size-4" />
          Tus datos solo los ves tú.
        </p>
      </aside>

      <main className="flex flex-1 flex-col items-center justify-center px-4 py-8 sm:px-6">
        <div className="w-full max-w-sm space-y-6">
          <div className="flex justify-center lg:hidden">
            <Brand />
          </div>
          <div className="rounded-xl bg-card p-6 shadow-card sm:p-8">{children}</div>
        </div>
      </main>
    </div>
  );
}
