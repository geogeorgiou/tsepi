import { currencySymbol, formatCentsParts, formatMoney } from "@fairshare/core";
import { fontSize } from "@fairshare/theme";
import { cn } from "@fairshare/theme/recipes";
import { Text } from "react-native";

const tabular = { fontVariant: ["tabular-nums" as const] };

/**
 * An amount in the glass format, € after the number, tabular digits. `hero` draws the big
 * balance: integer at `size`, muted decimals at ~0.57×, the symbol at 0.5×. Nests inside
 * another `<Text>`.
 */
export function Money({
  cents,
  currency = "EUR",
  signed,
  hero,
  size = fontSize["3xl"],
  className,
}: {
  cents: number;
  currency?: string;
  signed?: boolean;
  hero?: boolean;
  size?: number;
  className?: string;
}) {
  const label = formatMoney(cents, currency, { signed });
  if (!hero) {
    return (
      <Text className={className} style={tabular}>
        {label}
      </Text>
    );
  }
  const p = formatCentsParts(cents, { signed });
  const { symbol, position } = currencySymbol(currency);
  const symbolStyle = { fontSize: Math.round(size * 0.5) };
  return (
    <Text
      accessibilityLabel={label}
      className={cn("font-extrabold text-fg", className)}
      style={[tabular, { fontSize: size, lineHeight: size * 1.1, letterSpacing: -size * 0.04 }]}
    >
      {p.sign}
      {position === "before" && (
        <Text className="font-bold" style={symbolStyle}>
          {symbol}
        </Text>
      )}
      {p.int}
      <Text className="text-fg-muted" style={{ fontSize: Math.round(size * 0.57) }}>
        .{p.dec}
      </Text>
      {position === "after" && (
        <Text className="font-bold" style={symbolStyle}>
          {" "}
          {symbol}
        </Text>
      )}
    </Text>
  );
}
