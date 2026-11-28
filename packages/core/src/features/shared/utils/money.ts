export function parseAmountToCents(input: string): number | null {
  let s = input.trim().replace(/\s/g, "");
  if (!s) return null;

  const lastComma = s.lastIndexOf(",");
  const lastDot = s.lastIndexOf(".");
  if (lastComma > -1 && lastDot > -1) {
    s = lastComma > lastDot ? s.replace(/\./g, "").replace(",", ".") : s.replace(/,/g, "");
  } else if (lastComma > -1) {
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
  sign: "+" | "−" | "";
  int: string;
  dec: string;
}

export function formatCentsParts(cents: number, { signed = false } = {}): MoneyParts {
  const abs = Math.round(Math.abs(cents));
  const sign = abs === 0 ? "" : cents < 0 ? "−" : signed ? "+" : "";
  const int = String(Math.floor(abs / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return { sign, int, dec: String(abs % 100).padStart(2, "0") };
}

export interface CurrencySymbol {
  symbol: string;
  position: "before" | "after";
}

const SYMBOLS: Record<string, CurrencySymbol> = {
  EUR: { symbol: "€", position: "after" },
  USD: { symbol: "$", position: "before" },
  GBP: { symbol: "£", position: "before" },
};

export function currencySymbol(currency = "EUR"): CurrencySymbol {
  return SYMBOLS[currency] ?? { symbol: currency, position: "after" };
}

export function formatMoney(cents: number, currency = "EUR", opts?: { signed?: boolean }): string {
  const p = formatCentsParts(cents, opts);
  const { symbol, position } = currencySymbol(currency);
  const amount = `${p.int}.${p.dec}`;
  return position === "before" ? `${p.sign}${symbol}${amount}` : `${p.sign}${amount} ${symbol}`;
}
