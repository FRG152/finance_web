import Link from "next/link";

const NAV = [
  { href: "/dashboard", label: "Resumen" },
  { href: "/transacciones", label: "Transacciones" },
  { href: "/cuentas", label: "Cuentas" },
  { href: "/categorias", label: "Categorías" },
  { href: "/presupuestos", label: "Presupuestos" },
  { href: "/metas", label: "Metas" },
  { href: "/recurrentes", label: "Recurrentes" },
  { href: "/reportes", label: "Reportes" },
  { href: "/ajustes", label: "Ajustes" },
] as const;

export default function DashboardLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex flex-1">
      <aside className="w-56 shrink-0 border-r border-border p-4">
        <p className="mb-4 font-semibold">Finance Web</p>
        <nav className="flex flex-col gap-1 text-sm">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="rounded-md px-2 py-1 transition-colors duration-150 hover:bg-muted">
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
