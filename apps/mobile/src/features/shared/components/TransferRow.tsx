import { text } from "@fairshare/theme/recipes";
import type { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";
import { rowClass } from "../utils/rowClass";
import { Avatar } from "./Avatar";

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
