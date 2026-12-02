import type { ActivityItem } from "@tsepi/core";
import { useT, useTransferText } from "@tsepi/i18n";
import { cn, text } from "@tsepi/theme/recipes";
import { Pressable, Text, View } from "react-native";
import { rowClass } from "../utils/rowClass";
import { Avatar } from "./Avatar";
import { Money } from "./Money";

export function ActivityRow({
  item,
  first,
  onPress,
}: {
  item: ActivityItem;
  first?: boolean;
  onPress: () => void;
}) {
  const t = useT();
  const transfer = useTransferText();
  const paid = item.paidByMe ? t("expense.youPaid") : t("expense.paid", { name: item.paidByName });
  const settlement = item.kind === "settlement";
  const title = settlement
    ? transfer(
        "paid",
        item.paidByMe ? null : item.paidByName,
        item.toMe ? null : (item.toName ?? "?"),
      )
    : item.description || t("expense.fallbackDescription");
  const caption = settlement ? item.groupName : `${paid} · ${item.groupName}`;
  const mine = item.mySignedCents;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className={cn(rowClass(first), "active:opacity-80")}
    >
      <Avatar name={item.paidByName} className="size-10" labelClassName="text-sm" />
      <View className="flex-1 gap-0.5">
        <Text className={text({ variant: "strong" })} numberOfLines={1}>
          {title}
        </Text>
        <Text className={text({ variant: "caption" })} numberOfLines={1}>
          {caption}
        </Text>
      </View>
      {mine === null ? (
        <Money
          cents={item.amountCents}
          currency={item.currency}
          className="text-md font-bold text-fg"
        />
      ) : (
        <Money
          cents={mine}
          currency={item.currency}
          signed
          className={cn("text-md font-bold", mine > 0 ? "text-positive" : "text-negative")}
        />
      )}
    </Pressable>
  );
}
