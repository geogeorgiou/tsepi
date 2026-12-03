import type { Id } from "@tsepi/core";
import { useTsepi, useTsepiActions } from "@tsepi/core/react";
import { useTransferText } from "@tsepi/i18n";
import { cn } from "@tsepi/theme/recipes";
import { View } from "react-native";
import { Money } from "./Money";
import { TransferRow } from "./TransferRow";

export interface Transfer {
  groupId: Id;
  from: Id;
  to: Id;
  amountCents: number;
  caption?: string;
}

export function SettleUpForm({
  transfers,
  onSquare,
}: {
  transfers: readonly Transfer[];
  onSquare?: () => void;
}) {
  const groups = useTsepi((s) => s.groups);
  const { recordSettlement } = useTsepiActions();
  const transfer = useTransferText();

  return (
    <View>
      {transfers.map((tr, i) => {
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
            first={i === 0}
            avatar={nameOf(fromMe ? tr.to : tr.from)}
            label={phrase}
            caption={tr.caption}
            title={
              <>
                {phrase}{" "}
                <Money
                  cents={tr.amountCents}
                  currency={group.currency}
                  className={cn("font-bold", toMe && "text-positive", fromMe && "text-negative")}
                />
              </>
            }
            onMarkPaid={() => {
              const square = recordSettlement(tr.groupId, {
                from: tr.from,
                to: tr.to,
                amountCents: tr.amountCents,
              });
              if (square) onSquare?.();
            }}
          />
        );
      })}
    </View>
  );
}
