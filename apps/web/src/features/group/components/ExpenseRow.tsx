import { type Expense, type Id, myCashFlow } from "@tsepi/core";
import { type Party, useCategoryLabel, useT, useTransferText } from "@tsepi/i18n";
import { cn } from "@tsepi/theme/recipes";
import { ArrowLeftRight } from "lucide-react";
import { IconButton } from "#shared/components/IconButton";
import { Money } from "#shared/components/Money";
import { CategoryTile } from "./CategoryTile";

export function ExpenseRow({
  expense: e,
  first,
  currency,
  meId,
  who,
  onDelete,
}: {
  expense: Expense;
  first: boolean;
  currency: string;
  meId: Id | undefined;
  who: (id: Id) => Party;
  onDelete: () => void;
}) {
  const t = useT();
  const categoryLabel = useCategoryLabel();
  const transfer = useTransferText();
  const description = e.description || t("expense.fallbackDescription");
  const settlement = e.kind === "settlement";
  const to = e.splitAmong[0] ?? "";
  const payer = who(e.paidBy);
  const mine = myCashFlow(e, meId);
  const paid = payer === null ? t("expense.youPaid") : t("expense.paid", { name: payer });
  return (
    <li className={cn("flex items-center gap-3 py-3", !first && "border-t border-glass-divider")}>
      <CategoryTile category={e.category}>
        {settlement ? (
          <ArrowLeftRight size={18} strokeWidth={2.6} className="text-positive" />
        ) : undefined}
      </CategoryTile>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-md font-semibold">
          {settlement ? transfer("paid", payer, who(to)) : description}
        </span>
        <span className="truncate text-xs text-fg-muted">
          {settlement
            ? t("settlement.label")
            : `${paid} · ${t("expense.split", { count: e.splitAmong.length })}`}
          {e.category && ` · ${categoryLabel(e.category)}`}
        </span>
      </div>
      <Money
        cents={mine ?? e.amountCents}
        currency={currency}
        signed={mine !== null}
        className={cn(
          "text-md font-bold",
          mine !== null && (mine > 0 ? "text-positive" : "text-negative"),
        )}
      />
      <IconButton
        aria-label={
          settlement
            ? t("expense.deleteSettlementLabel")
            : t("expense.deleteLabel", { name: description })
        }
        onClick={onDelete}
      />
    </li>
  );
}
