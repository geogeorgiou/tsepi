# 2. The money format is deliberately not locale-aware

Status: accepted

## Context

The glass UI styles the parts of an amount separately: the integer, muted decimals and a smaller symbol. Locale
formatting (`Intl.NumberFormat`) changes separators, symbol position and minus sign per locale and engine, and
Hermes and browsers don't agree on every locale. Slicing its output to style the parts would be fragile.

## Decision

`formatCentsParts`, `currencySymbol` and `formatMoney` use one fixed format everywhere: `.` for decimals, `,` for
thousands, always two decimals, and the true minus sign U+2212 (`−`). `+` appears only when asked for, and zero is
never signed. `€` goes after the amount with a space (`62.40 €`); `$` and `£` go before it, after the sign
(`−£5.00`). An unknown currency code goes after the amount.

Parsing what people type (`parseAmountToCents`) stays lenient: it accepts both separator styles.

## Consequences

- Amounts look the same on web, iOS and Android, and each part can be styled without parsing strings.
- People in locales that write `1.234,56` see `1,234.56`. Localising the display would replace this decision.
