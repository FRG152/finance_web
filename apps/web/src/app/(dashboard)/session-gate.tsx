"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

import { ErrorState } from "@/components/ui/error-state";
import { useMe } from "@/lib/session";

/**
 * Protege las rutas de (dashboard): sin sesión (C-33 responde 401) lleva a Inicio de sesión.
 * Mientras se consulta la sesión muestra un estado de carga sencillo.
 *
 * La vista se monta siempre, pero queda oculta (`hidden`) hasta confirmar la sesión: así Next puede
 * prerenderizarla (validación de instant UI) y sus datos se piden en paralelo con "me".
 */
export function SessionGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { data: user, isError, refetch, isRefetching } = useMe();
  const ready = !!user;

  useEffect(() => {
    if (user === null) router.replace("/login");
  }, [user, router]);

  return (
    <>
      {!ready &&
        (isError ? (
          <ErrorState
            message="No pudimos comprobar tu sesión. Revisa tu conexión e inténtalo de nuevo."
            onRetry={() => void refetch()}
            retrying={isRefetching}
          />
        ) : (
          <p role="status" className="m-auto text-sm text-muted-foreground">
            Cargando…
          </p>
        ))}
      <div hidden={!ready} className={ready ? "contents" : undefined}>
        {children}
      </div>
    </>
  );
}
