import type { Id } from "@tsepi/core";
import { useTsepi, useTsepiActions } from "@tsepi/core/react";
import { useT, useTransferText } from "@tsepi/i18n";
import { cn } from "@tsepi/theme/recipes";
import { Money } from "./Money";
import { TransferRow } from "./TransferRow";

export interface Transfer {
  groupId: Id;
  from: Id;
  to: Id;
  amountCents: number;
  caption?: string;
}

export function SettleUpForm({ transfers }: { transfers: readonly Transfer[] }) {
  const groups = useTsepi((s) => s.groups);
  const { recordSettlement } = useTsepiActions();
  const t = useT();
  const transfer = useTransferText();

  return (
    <ul className="flex flex-col">
      {transfers.map((tr) => {
        const group = groups.find((g) => g.id === tr.groupId);
        if (!group) return null;
        const nameOf = (id: Id) => group.members.find((m) => m.id === id)?.name ?? "?";
        const who = (id: Id) => (id === group.meId ? null : nameOf(id));
        const toMe = tr.to === group.meId;
        const fromMe = tr.from === group.meId;
        const phrase = transfer("pays", who(tr.from), who(tr.to));
        return (
          <TransferRow
            key={`${tr.groupId}-${tr.from}-${tr.to}`}
            avatar={nameOf(fromMe ? tr.to : tr.from)}
            phrase={phrase}
            caption={tr.caption}
            label={
              tr.caption
                ? t("settlement.markPaidInGroupLabel", { phrase, group: tr.caption })
                : t("settlement.markPaidLabel", { phrase })
            }
            amount={
              <Money
                cents={tr.amountCents}
                currency={group.currency}
                className={cn(
                  "text-md font-bold",
                  toMe && "text-positive",
                  fromMe && "text-negative",
                )}
              />
            }
            onMarkPaid={() =>
              recordSettlement(tr.groupId, {
                from: tr.from,
                to: tr.to,
                amountCents: tr.amountCents,
              })
            }
          />
        );
      })}
    </ul>
  );
}
