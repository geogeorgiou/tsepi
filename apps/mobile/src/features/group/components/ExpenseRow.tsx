import type { Expense, Id } from "@tsepi/core";
import { type Party, useT, useTransferText } from "@tsepi/i18n";
import { cn, text } from "@tsepi/theme/recipes";
import { ArrowLeftRight } from "lucide-react-native";
import { Alert, Pressable, Text, View } from "react-native";
import { Money } from "#shared/components/Money";
import { usePalette } from "#shared/hooks/usePalette";
import { CategoryTile } from "./CategoryTile";

export interface ExpenseRowProps {
  expense: Expense;
  currency: string;
  first: boolean;
  who: (id: Id) => Party;
  onDelete: () => void;
}

export function ExpenseRow({ expense: e, currency, first, who, onDelete }: ExpenseRowProps) {
  const palette = usePalette();
  const t = useT();
  const transfer = useTransferText();
  const settlement = e.kind === "settlement";
  const payer = who(e.paidBy);
  const paid = payer === null ? t("expense.youPaid") : t("expense.paid", { name: payer });
  const title = settlement
    ? transfer("paid", payer, who(e.splitAmong[0] ?? ""))
    : e.description || t("expense.fallbackDescription");
  return (
    <Pressable
      accessibilityHint={t("expense.deleteHint")}
      onLongPress={() =>
        Alert.alert(
          settlement ? t("expense.deleteSettlementConfirm") : t("expense.deleteConfirm"),
          title,
          [
            { text: t("common.cancel"), style: "cancel" },
            { text: t("common.delete"), style: "destructive", onPress: onDelete },
          ],
        )
      }
      className={cn(
        "flex-row items-center gap-3 py-3 active:opacity-80",
        !first && "border-t border-glass-divider",
      )}
    >
      <CategoryTile category={e.category}>
        {settlement ? (
          <ArrowLeftRight size={18} strokeWidth={2.6} color={palette.positive} />
        ) : undefined}
      </CategoryTile>
      <View className="flex-1 gap-0.5">
        <Text className={text({ variant: "strong" })} numberOfLines={1}>
          {title}
        </Text>
        <Text className={text({ variant: "caption" })} numberOfLines={1}>
          {settlement
            ? t("settlement.label")
            : `${paid} · ${t("expense.split", { count: e.splitAmong.length })}`}
        </Text>
      </View>
      <Money cents={e.amountCents} currency={currency} className="text-md font-bold text-fg" />
    </Pressable>
  );
}
