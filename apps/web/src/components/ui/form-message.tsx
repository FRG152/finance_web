import { CircleAlert } from "lucide-react";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

/**
 * Error de un campo, debajo del input. Dale un id y apúntalo desde el input con aria-describedby
 * (y aria-invalid="true"). No se pinta si no hay mensaje.
 */
function FieldError({ className, children, ...props }: ComponentProps<"p">) {
  if (!children) return null;
  return (
    <p data-slot="field-error" className={cn("text-xs text-destructive", className)} {...props}>
      {children}
    </p>
  );
}

/** Texto de ayuda de un campo (p. ej. "De 8 a 72 caracteres."). */
function FieldHint({ className, ...props }: ComponentProps<"p">) {
  return <p data-slot="field-hint" className={cn("text-xs text-muted-foreground", className)} {...props} />;
}

/**
 * Error general del formulario (credenciales, límite de intentos, sin conexión…).
 * Va arriba de los campos, se anuncia con role="alert" y puede recibir el foco (tabIndex -1).
 */
function FormError({ className, children, ...props }: ComponentProps<"div">) {
  if (!children) return null;
  return (
    <div
      role="alert"
      tabIndex={-1}
      data-slot="form-error"
      className={cn(
        "flex items-start gap-2 rounded-md bg-destructive/10 px-3 py-2.5 text-sm text-destructive",
        className,
      )}
      {...props}
    >
      <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export { FieldError, FieldHint, FormError };
