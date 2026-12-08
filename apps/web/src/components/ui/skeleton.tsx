import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

/**
 * Bloque de carga con la forma del contenido real (guía §7). Es decorativo: el contenedor que carga
 * lleva aria-busy="true" y un texto sr-only "Cargando…".
 */
function Skeleton({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      aria-hidden
      data-slot="skeleton"
      className={cn("animate-pulse rounded-md bg-muted motion-reduce:animate-none", className)}
      {...props}
    />
  );
}

export { Skeleton };
