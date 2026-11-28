import type { ActivityItem } from "@fairshare/core";
import { cn, text } from "@fairshare/theme/recipes";
import { Pressable, Text, View } from "react-native";
import { rowClass } from "../utils/rowClass";
import { Avatar } from "./Avatar";
import { Money } from "./Money";

/** "Pingo Doce · Cleo paid · Lisbon trip", or "Ben paid you · Ski weekend" for a settlement. */
export function ActivityRow({
  item,
  first,
  onPress,
}: {
  item: ActivityItem;
  first?: boolean;
  onPress: () => void;
}) {
  const payer = item.paidByMe ? "You" : item.paidByName;
  const settlement = item.kind === "settlement";
  const title = settlement
    ? `${payer} paid ${item.toMe ? "you" : (item.toName ?? "?")}`
    : item.description;
  const caption = settlement ? item.groupName : `${payer} paid · ${item.groupName}`;
  /** Settlements I'm in: signed and toned from my side, like the web dashboard. */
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
