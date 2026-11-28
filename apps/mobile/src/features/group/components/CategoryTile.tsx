import { categoryEmoji } from "@fairshare/core";
import type { ReactNode } from "react";
import { Text, View } from "react-native";

export function CategoryTile({ category, children }: { category?: string; children?: ReactNode }) {
  return (
    <View className="size-10 items-center justify-center rounded-md border border-glass-border bg-transparent">
      {children ?? <Text className="text-lg">{categoryEmoji(category)}</Text>}
    </View>
  );
}
