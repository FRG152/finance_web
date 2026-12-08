// Los montos viajan y se guardan como enteros en centavos (glosario: "Monto / Importe").

/** Convierte un monto decimal (p. ej. 12.34) a centavos (1234). */
export function toCents(amount: number): number {
  return Math.round(amount * 100);
}

/** Convierte centavos (1234) a decimal (12.34). Solo para mostrar. */
export function fromCents(cents: number): number {
  return cents / 100;
}

/** Formatea centavos como moneda según el locale del usuario. */
export function formatMoney(cents: number, currency = 'MXN', locale = 'es-MX'): string {
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(cents / 100);
}
