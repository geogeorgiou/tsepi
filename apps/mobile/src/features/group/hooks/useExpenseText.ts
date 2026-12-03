import type { Expense, Id } from "@tsepi/core";
import { type Party, useT, useTransferText } from "@tsepi/i18n";

export function useExpenseText(who: (id: Id) => Party) {
  const t = useT();
  const transfer = useTransferText();
  return (e: Expense) => {
    const settlement = e.kind === "settlement";
    const payer = who(e.paidBy);
    const paid = payer === null ? t("expense.youPaid") : t("expense.paid", { name: payer });
    return {
      settlement,
      title: settlement
        ? transfer("paid", payer, who(e.splitAmong[0] ?? ""))
        : e.description || t("expense.fallbackDescription"),
      detail: settlement
        ? t("settlement.label")
        : `${paid} · ${t("expense.split", { count: e.splitAmong.length })}`,
    };
  };
}
