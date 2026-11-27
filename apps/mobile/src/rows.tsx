/**
 * List rows shared by the home screen, the Activity and Settle up tabs and the group's Settle up
 * sheet. They go inside one `Glass` list (`px-4 py-1.5`); `first` drops the top divider.
 */
import type { ActivityItem } from "@fairshare/core";
import { cn, text } from "@fairshare/theme/recipes";
import type { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";
import { Avatar, Money } from "./ui";

const rowClass = (first?: boolean) =>
  cn("flex-row items-center gap-3 py-3", !first && "border-t border-glass-divider");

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

/** One suggested transfer with its "Mark as paid" button. `title` is phrased from my side. */
export function TransferRow({
  avatar,
  title,
  label,
  caption,
  first,
  onMarkPaid,
}: {
  avatar: string;
  title: ReactNode;
  /** Plain-text title for the button's accessibility label. */
  label: string;
  caption?: string;
  first?: boolean;
  onMarkPaid: () => void;
}) {
  return (
    <View className={rowClass(first)}>
      <Avatar name={avatar} className="size-10" labelClassName="text-sm" />
      <View className="flex-1 gap-0.5">
        <Text className={text({ variant: "strong" })}>{title}</Text>
        {caption && <Text className={text({ variant: "caption" })}>{caption}</Text>}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Mark as paid: ${label}`}
        onPress={onMarkPaid}
        className="min-h-11 justify-center rounded-full bg-primary px-4 active:opacity-80"
      >
        <Text className="text-sm font-bold text-on-primary">Mark as paid</Text>
      </Pressable>
    </View>
  );
}
