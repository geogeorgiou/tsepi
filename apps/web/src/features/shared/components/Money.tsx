import { currencySymbol, formatCentsParts, formatMoney } from "@fairshare/core";
import { fontSize } from "@fairshare/theme";
import { cn } from "@fairshare/theme/recipes";

/**
 * An amount in the glass format, € after the number, tabular digits. `hero` draws the big
 * balance: integer at `size`, muted decimals at ~0.57×, the symbol at 0.5×.
 */
export function Money({
  cents,
  currency = "EUR",
  signed,
  hero,
  size = fontSize["4xl"],
  className,
}: {
  cents: number;
  currency?: string;
  signed?: boolean;
  hero?: boolean;
  /** Integer size: px, or any CSS length such as `clamp(48px, 14vw, 72px)`. */
  size?: number | string;
  className?: string;
}) {
  if (!hero) {
    return (
      <span className={cn("whitespace-nowrap tabular-nums", className)}>
        {formatMoney(cents, currency, { signed })}
      </span>
    );
  }
  const p = formatCentsParts(cents, { signed });
  const { symbol, position } = currencySymbol(currency);
  return (
    <span
      className={cn("font-extrabold tracking-tighter whitespace-nowrap tabular-nums", className)}
      style={{ fontSize: size, lineHeight: 1 }}
      aria-label={formatMoney(cents, currency, { signed })}
    >
      {p.sign}
      {position === "before" && (
        <span className="mr-[0.05em] font-bold" style={{ fontSize: "0.5em" }}>
          {symbol}
        </span>
      )}
      {p.int}
      <span className="text-fg-muted" style={{ fontSize: "0.57em" }}>
        .{p.dec}
      </span>
      {position === "after" && (
        <span className="ml-[0.1em] font-bold" style={{ fontSize: "0.5em" }}>
          {symbol}
        </span>
      )}
    </span>
  );
}
