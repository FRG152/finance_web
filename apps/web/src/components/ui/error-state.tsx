"use client";

import { CircleAlert, RotateCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Error de carga en el lugar del contenido (guía §7). El resto de la página sigue funcionando.
 */
type ErrorStateProps = {
  /** Qué no se pudo cargar y qué hacer. */
  message?: string;
  onRetry?: () => void;
  /** true mientras se reintenta: el botón muestra carga. */
  retrying?: boolean;
  className?: string;
};

function ErrorState({
  message = "No pudimos cargar esta información. Revisa tu conexión e inténtalo de nuevo.",
  onRetry,
  retrying = false,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      data-slot="error-state"
      className={cn("flex flex-1 flex-col items-center justify-center gap-3 py-6 text-center", className)}
    >
      <span className="flex size-11 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <CircleAlert aria-hidden className="size-5" />
      </span>
      <p className="mx-auto max-w-xs text-sm text-muted-foreground">{message}</p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry} loading={retrying}>
          {!retrying && <RotateCw aria-hidden />}
          Reintentar
        </Button>
      )}
    </div>
  );
}

export { ErrorState };
export type { ErrorStateProps };
