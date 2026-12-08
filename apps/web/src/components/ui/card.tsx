import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

/** Tarjeta base (guía §5 Card). Variante `accent` para una sola tarjeta destacada por vista. */
function Card({ className, variant = "default", ...props }: ComponentProps<"section"> & { variant?: "default" | "accent" }) {
  return (
    <section
      data-slot="card"
      className={cn(
        "flex flex-col gap-4 rounded-xl p-4 md:p-5",
        variant === "accent" ? "bg-accent text-accent-foreground" : "bg-card text-card-foreground shadow-card",
        className,
      )}
      {...props}
    />
  );
}

/** Encabezado: título a la izquierda y acción (p. ej. "Ver todo") a la derecha. */
function CardHeader({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="card-header" className={cn("flex min-h-9 items-center justify-between gap-2", className)} {...props} />;
}

function CardTitle({ className, ...props }: ComponentProps<"h2">) {
  return <h2 data-slot="card-title" className={cn("text-base font-medium", className)} {...props} />;
}

function CardContent({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="card-content" className={cn("flex flex-1 flex-col gap-4", className)} {...props} />;
}

export { Card, CardHeader, CardTitle, CardContent };
