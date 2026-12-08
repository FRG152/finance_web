import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

/** Etiqueta visible de un campo. Usa siempre htmlFor con el id del campo. */
function Label({ className, ...props }: ComponentProps<"label">) {
  return (
    <label
      data-slot="label"
      className={cn("text-sm font-medium text-foreground peer-disabled:opacity-50", className)}
      {...props}
    />
  );
}

export { Label };
