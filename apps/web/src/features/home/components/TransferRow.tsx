import type { MyTransfer } from "@fairshare/core";
import { useFairshare } from "@fairshare/core/react";
import { cn } from "@fairshare/theme/recipes";
import { Avatar } from "../../shared/components/Avatar";
import { Button } from "../../shared/components/Button";
import { Money } from "../../shared/components/Money";

export function TransferRow({ transfer: t }: { transfer: MyTransfer }) {
  const { dispatch } = useFairshare();
  const paysMe = t.direction === "pays-you";
  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-glass-divider py-3 first:border-t-0">
      <Avatar name={t.counterpartyName} size={36} />
      <span className="flex min-w-32 flex-1 flex-col">
        <span className="text-md font-semibold">
          {paysMe ? `${t.counterpartyName} pays you` : `You pay ${t.counterpartyName}`}
        </span>
        <span className="truncate text-sm text-fg-muted">{t.groupName}</span>
      </span>
      <Money
        cents={t.amountCents}
        currency={t.currency}
        className={cn("text-md font-bold", paysMe ? "text-positive" : "text-negative")}
      />
      <Button
        className="ml-auto rounded-full border-primary/40 bg-transparent px-4 text-sm text-primary hover:bg-nav-active"
        aria-label={`Mark as paid: ${paysMe ? `${t.counterpartyName} pays you` : `you pay ${t.counterpartyName}`}, ${t.groupName}`}
        onClick={() =>
          dispatch({
            type: "recordSettlement",
            groupId: t.groupId,
            from: t.fromId,
            to: t.toId,
            amountCents: t.amountCents,
          })
        }
      >
        Mark as paid
      </Button>
    </li>
  );
}
