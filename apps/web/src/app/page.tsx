import Link from "next/link";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 p-8 text-center">
      <h1 className="text-4xl font-semibold tracking-tight">Finance Web</h1>
      <p className="max-w-md text-muted-foreground">
        Controla, visualiza y da seguimiento a hacia dónde se dirige tu dinero.
      </p>
      <div className="flex gap-3">
        <Link href="/login" className="rounded-full bg-primary px-4 py-2 text-primary-foreground transition-colors duration-150 hover:bg-primary/90">
          Iniciar sesión
        </Link>
        <Link href="/registro" className="rounded-full bg-card px-4 py-2 transition-colors duration-150 hover:bg-muted">
          Crear usuario
        </Link>
      </div>
    </main>
  );
}
