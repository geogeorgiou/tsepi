import type { Group, Id } from "@tsepi/core";
import { useTsepiActions } from "@tsepi/core/react";
import { useLanguage, useT } from "@tsepi/i18n";
import { text } from "@tsepi/theme/recipes";
import { ArrowLeftRight, Trash2 } from "lucide-react-native";
import { Text, View } from "react-native";
import { Button } from "#shared/components/Button";
import { Money } from "#shared/components/Money";
import { usePalette } from "#shared/hooks/usePalette";
import { haptics } from "#shared/utils/haptics";
import { useExpenseText } from "../hooks/useExpenseText";
import { CategoryTile } from "./CategoryTile";

export interface DeleteExpenseFormProps {
  group: Group;
  expenseId: Id;
  onCancel: () => void;
  onDeleted: () => void;
}

export function DeleteExpenseForm({
  group,
  expenseId,
  onCancel,
  onDeleted,
}: DeleteExpenseFormProps) {
  const { deleteExpense } = useTsepiActions();
  const palette = usePalette();
  const language = useLanguage();
  const t = useT();
  const nameOf = (id: Id) => group.members.find((m) => m.id === id)?.name ?? "?";
  const describe = useExpenseText((id) => (id === group.meId ? null : nameOf(id)));
  const expense = group.expenses.find((e) => e.id === expenseId);

  if (!expense) return null;

  const { settlement, title, detail } = describe(expense);
  const date = new Intl.DateTimeFormat(language, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(expense.createdAt);

  return (
    <View className="gap-5">
      <View className="mt-0.5 max-w-full flex-row items-center gap-2.5 self-center">
        <CategoryTile category={expense.category}>
          {settlement ? (
            <ArrowLeftRight size={18} strokeWidth={2.6} color={palette.positive} />
          ) : undefined}
        </CategoryTile>
        <Text className="shrink text-md font-semibold text-fg" numberOfLines={1}>
          {title}
        </Text>
      </View>

      <View className="gap-3">
        <View className="items-center gap-1 rounded-lg border border-glass-divider bg-glass px-4 py-4">
          <Money
            cents={expense.amountCents}
            currency={group.currency}
            className="text-2xl font-extrabold text-fg"
          />
          <Text className={text({ variant: "caption" })}>{detail}</Text>
          <Text className={text({ variant: "caption" })}>{date}</Text>
        </View>
        <Text className={text({ variant: "muted", class: "text-center" })}>
          {t("expense.deleteNote")}
        </Text>
      </View>

      <View className="gap-1.5">
        <Button
          title={t("common.delete")}
          intent="destructive"
          block
          icon={Trash2}
          className="min-h-13.5 rounded-lg"
          labelClassName="text-[17px] font-bold"
          onPress={() => {
            onDeleted();
            deleteExpense(group.id, expense.id);
            void haptics.deleted();
          }}
        />
        <Button
          title={t("common.cancel")}
          intent="ghost"
          block
          className="min-h-12"
          onPress={onCancel}
        />
      </View>
    </View>
  );
}
