/** Formatos de presentación que no son dinero (el dinero se muestra con <Money>). */

const LOCALE = "es-MX";

const percentFormat = new Intl.NumberFormat(LOCALE, { minimumFractionDigits: 0, maximumFractionDigits: 1 });

/** 12.5 → "12.5 %". La API entrega porcentajes como número con 1 decimal. */
export function formatPercent(value: number): string {
  return `${percentFormat.format(value)} %`;
}

const compactMoneyFormat = new Intl.NumberFormat(LOCALE, {
  style: "currency",
  currency: "MXN",
  notation: "compact",
  maximumFractionDigits: 1,
});

/**
 * Centavos → "$12.3 k". Solo para ejes de gráficas, donde no cabe un componente.
 * En el resto de la UI usa <Money>.
 */
export function formatMoneyCompact(cents: number): string {
  return compactMoneyFormat.format(cents / 100);
}

/** "2026-12-08" → fecha local (sin desfase de zona horaria). */
export function parseDate(isoDate: string): Date {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(year, month - 1, day);
}

const shortDateFormat = new Intl.DateTimeFormat(LOCALE, { day: "numeric", month: "short" });
const longDateFormat = new Intl.DateTimeFormat(LOCALE, { day: "numeric", month: "long", year: "numeric" });

/** "2026-12-08" → "8 dic". */
export function formatShortDate(isoDate: string): string {
  return shortDateFormat.format(parseDate(isoDate)).replace(".", "");
}

/** "2026-12-08" → "8 de diciembre de 2026". */
export function formatLongDate(isoDate: string): string {
  return longDateFormat.format(parseDate(isoDate));
}

const monthFormat = new Intl.DateTimeFormat(LOCALE, { month: "long" });

/** "2026-12-01" → "diciembre 2026". */
export function formatMonthYear(isoDate: string): string {
  const date = parseDate(isoDate);
  return `${monthFormat.format(date)} ${date.getFullYear()}`;
}

/** "2026-12-01" → "diciembre". */
export function formatMonth(isoDate: string): string {
  return monthFormat.format(parseDate(isoDate));
}
