import { balanceWord, type OverviewGroup } from "@tsepi/core";
import { Trans, useT } from "@tsepi/i18n";
import { swatchAt } from "@tsepi/theme";
import { cn } from "@tsepi/theme/recipes";
import { CategoryBar } from "#shared/components/CategoryBar";
import { Glass } from "#shared/components/Glass";
import { Money } from "#shared/components/Money";
import { Tile } from "#shared/components/Tile";
import { href } from "#shared/utils/routes";
import { amountTone } from "../utils/amountTone";

export function GroupCard({ group: g }: { group: OverviewGroup }) {
  const t = useT();
  return (
    <a href={href.group(g.id)} className="flex flex-1 rounded-xl">
      <Glass className="flex-1 gap-4.5 p-5 hover:bg-glass-strong">
        <div className="flex items-center justify-between gap-3">
          <Tile color={swatchAt(g.swatchIndex)}>{g.initials}</Tile>
          {g.myBalanceCents === null ? (
            <span className="text-sm font-semibold text-primary">{t("home.pickWhoYouAre")}</span>
          ) : (
            <span className={cn("flex flex-col items-end", amountTone(g.myBalanceCents))}>
              <Money
                cents={g.myBalanceCents}
                currency={g.currency}
                signed
                className="text-md font-bold"
              />
              <span className="text-xs font-medium">
                {t(`balance.${balanceWord(g.myBalanceCents, true)}`)}
              </span>
            </span>
          )}
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-md font-semibold">{g.name}</span>
          <span className="text-sm text-fg-muted">
            {t("group.memberCount", { count: g.memberCount })} ·{" "}
            <Trans
              i18nKey="home.spent"
              components={{ amount: <Money cents={g.totalCents} currency={g.currency} /> }}
            />
          </span>
        </div>
        <CategoryBar
          parts={g.categories.map((c) => ({
            key: c.category,
            cents: c.totalCents,
            color: swatchAt(c.swatchIndex),
          }))}
        />
      </Glass>
    </a>
  );
}
