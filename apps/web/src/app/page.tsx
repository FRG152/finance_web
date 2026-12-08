import Link from "next/link";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 p-8 text-center">
      <h1 className="text-4xl font-semibold tracking-tight">Finance Web</h1>
      <p className="max-w-md text-zinc-600 dark:text-zinc-400">
        Controla, visualiza y da seguimiento a hacia dónde se dirige tu dinero.
      </p>
      <div className="flex gap-3">
        <Link href="/login" className="rounded-md bg-black px-4 py-2 text-white dark:bg-white dark:text-black">
          Iniciar sesión
        </Link>
        <Link href="/registro" className="rounded-md border px-4 py-2">
          Crear cuenta
        </Link>
      </div>
    </main>
  );
}
