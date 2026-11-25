/**
 * Parse user-typed amounts ("12", "12.5", "12,50", " 1,234.56 ") to integer cents.
 * Returns null for anything that isn't a positive amount.
 */
export function parseAmountToCents(input: string): number | null {
  let s = input.trim().replace(/\s/g, "");
  if (!s) return null;

  const lastComma = s.lastIndexOf(",");
  const lastDot = s.lastIndexOf(".");
  if (lastComma > -1 && lastDot > -1) {
    // Both present: whichever comes last is the decimal separator.
    s = lastComma > lastDot ? s.replace(/\./g, "").replace(",", ".") : s.replace(/,/g, "");
  } else if (lastComma > -1) {
    // Only commas: "12,50" is decimal; "1,234" is thousands.
    const decimals = s.length - lastComma - 1;
    s = decimals === 3 && s.indexOf(",") === lastComma ? s.replace(",", "") : s.replace(",", ".");
  }

  if (!/^\d+(\.\d{0,2})?$/.test(s)) return null;
  const cents = Math.round(Number(s) * 100);
  return cents > 0 ? cents : null;
}

const formatters = new Map<string, Intl.NumberFormat>();

export function formatCents(cents: number, currency = "EUR"): string {
  let f = formatters.get(currency);
  if (!f) {
    f = new Intl.NumberFormat(undefined, { style: "currency", currency });
    formatters.set(currency, f);
  }
  return f.format(cents / 100);
}

export const CURRENCIES = ["EUR", "USD", "GBP"] as const;
