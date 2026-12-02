import type { ActivityItem } from "@tsepi/core";
import { useT, useTransferText } from "@tsepi/i18n";
import { cn } from "@tsepi/theme/recipes";
import { Avatar } from "#shared/components/Avatar";
import { Money } from "#shared/components/Money";
import { href } from "#shared/utils/routes";
import { amountTone } from "../utils/amountTone";

export function ActivityRow({ item: a, first }: { item: ActivityItem; first: boolean }) {
  const t = useT();
  const transfer = useTransferText();
  const paid = a.paidByMe ? t("expense.youPaid") : t("expense.paid", { name: a.paidByName });
  const settlement = a.kind === "settlement";
  const mine = a.mySignedCents;
  return (
    <li className={cn("flex items-center gap-3 py-3.5", !first && "border-t border-glass-divider")}>
      <Avatar name={a.paidByName} size={40} />
      <a
        href={href.group(a.groupId)}
        className="flex min-h-11 min-w-0 flex-1 flex-col justify-center gap-0.5"
      >
        <span className="truncate text-md font-semibold">
          {settlement
            ? transfer("paid", a.paidByMe ? null : a.paidByName, a.toMe ? null : (a.toName ?? "?"))
            : a.description || t("expense.fallbackDescription")}
        </span>
        <span className="truncate text-sm text-fg-muted">
          {settlement ? t("settlement.label") : paid} · {a.groupName}
        </span>
      </a>
      <Money
        cents={mine ?? a.amountCents}
        currency={a.currency}
        signed={mine !== null}
        className={cn("text-md font-bold", mine !== null && amountTone(mine))}
      />
    </li>
  );
}
