import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

/**
 * Campo de texto base. Siempre va con un <Label htmlFor> visible.
 * Con error: aria-invalid y aria-describedby apuntando al <FieldError>.
 */
function Input({ className, type = "text", ...props }: ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-10 w-full min-w-0 rounded-md border border-input bg-card px-3 text-sm text-foreground transition-colors duration-150",
        "placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50",
        "aria-invalid:border-destructive",
        "file:border-0 file:bg-transparent file:text-sm file:font-medium",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
