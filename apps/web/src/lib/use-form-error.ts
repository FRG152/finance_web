"use client";

import { useCallback, useState } from "react";

/** Callback ref: enfoca el elemento al montarse. */
export function focusOnMount(element: HTMLElement | null) {
  element?.focus();
}

/**
 * Error general de un formulario (FormError). Úsalo así:
 * `<FormError key={formError.key} ref={focusOnMount}>{formError.message}</FormError>`.
 * Cada error nuevo cambia `key`, el FormError se vuelve a montar y recibe el foco aunque el texto se
 * repita, para que se anuncie (§6.5, "Foco").
 */
export function useFormError() {
  const [state, setState] = useState<{ message: string; key: number } | null>(null);

  const show = useCallback(
    (message: string) => setState((prev) => ({ message, key: (prev?.key ?? 0) + 1 })),
    [],
  );
  const clear = useCallback(() => setState(null), []);

  return { message: state?.message ?? null, key: state?.key ?? 0, show, clear };
}
