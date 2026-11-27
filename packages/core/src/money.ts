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

export interface MoneyParts {
  /** "−" is the true minus sign (U+2212). "+" only with `signed`. Zero is never signed. */
  sign: "+" | "−" | "";
  /** Integer part with "," thousands separators: "1,248". */
  int: string;
  /** Always two digits, without the "." separator: "60". */
  dec: string;
}

/**
 * Pieces of an amount for the glass UI's money format (`62.40 €`, `+62.40 €`, `−38.50 €`), so
 * apps can style the integer, decimals and symbol separately without slicing strings.
 * Deliberately not locale-aware: "." decimals, "," thousands; `currencySymbol` says where the symbol goes.
 */
export function formatCentsParts(cents: number, { signed = false } = {}): MoneyParts {
  const abs = Math.round(Math.abs(cents));
  const sign = abs === 0 ? "" : cents < 0 ? "−" : signed ? "+" : "";
  const int = String(Math.floor(abs / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return { sign, int, dec: String(abs % 100).padStart(2, "0") };
}

export interface CurrencySymbol {
  symbol: string;
  /** "before" hugs the amount after the sign (`−£5.00`); "after" follows it with a space (`62.40 €`). */
  position: "before" | "after";
}

const SYMBOLS: Record<string, CurrencySymbol> = {
  EUR: { symbol: "€", position: "after" },
  USD: { symbol: "$", position: "before" },
  GBP: { symbol: "£", position: "before" },
};

/** A currency's symbol and which side of the amount it goes. Unknown codes go after, as the code. */
export function currencySymbol(currency = "EUR"): CurrencySymbol {
  return SYMBOLS[currency] ?? { symbol: currency, position: "after" };
}

/** One-line money string in the glass format: `1,248.60 €`, `−38.50 €`, `+$3.00`. */
export function formatMoney(cents: number, currency = "EUR", opts?: { signed?: boolean }): string {
  const p = formatCentsParts(cents, opts);
  const { symbol, position } = currencySymbol(currency);
  const amount = `${p.int}.${p.dec}`;
  return position === "before" ? `${p.sign}${symbol}${amount}` : `${p.sign}${amount} ${symbol}`;
}
