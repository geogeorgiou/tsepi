import type { MyTransfer } from "@tsepi/core";
import { useTsepiActions } from "@tsepi/core/react";
import { useT, useTransferText } from "@tsepi/i18n";
import { cn } from "@tsepi/theme/recipes";
import { Avatar } from "#shared/components/Avatar";
import { Button } from "#shared/components/Button";
import { Money } from "#shared/components/Money";

export function TransferRow({ transfer: tr }: { transfer: MyTransfer }) {
  const { recordSettlement } = useTsepiActions();
  const t = useT();
  const transfer = useTransferText();
  const paysMe = tr.direction === "pays-you";
  const phrase = paysMe
    ? transfer("pays", tr.counterpartyName, null)
    : transfer("pays", null, tr.counterpartyName);
  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-glass-divider py-3 first:border-t-0">
      <Avatar name={tr.counterpartyName} size={36} />
      <span className="flex min-w-32 flex-1 flex-col">
        <span className="text-md font-semibold">{phrase}</span>
        <span className="truncate text-sm text-fg-muted">{tr.groupName}</span>
      </span>
      <Money
        cents={tr.amountCents}
        currency={tr.currency}
        className={cn("text-md font-bold", paysMe ? "text-positive" : "text-negative")}
      />
      <Button
        className="ml-auto rounded-full border-primary/40 bg-transparent px-4 text-sm text-primary hover:bg-nav-active"
        aria-label={t("settlement.markPaidInGroupLabel", { phrase, group: tr.groupName })}
        onClick={() =>
          recordSettlement(tr.groupId, {
            from: tr.fromId,
            to: tr.toId,
            amountCents: tr.amountCents,
          })
        }
      >
        {t("settlement.markPaid")}
      </Button>
    </li>
  );
}
