import type { Expense, Id } from "@tsepi/core";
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
  who: (id: Id, subject?: boolean) => string;
  onDelete: () => void;
}

export function ExpenseRow({ expense: e, currency, first, who, onDelete }: ExpenseRowProps) {
  const palette = usePalette();
  const settlement = e.kind === "settlement";
  const title = settlement
    ? `${who(e.paidBy)} paid ${who(e.splitAmong[0] ?? "", false)}`
    : e.description;
  return (
    <Pressable
      accessibilityHint="Long-press to delete"
      onLongPress={() =>
        Alert.alert(settlement ? "Delete settlement?" : "Delete expense?", title, [
          { text: "Cancel", style: "cancel" },
          { text: "Delete", style: "destructive", onPress: onDelete },
        ])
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
          {settlement ? "Settlement" : `${who(e.paidBy)} paid · split ${e.splitAmong.length}`}
        </Text>
      </View>
      <Money cents={e.amountCents} currency={currency} className="text-md font-bold text-fg" />
    </Pressable>
  );
}
