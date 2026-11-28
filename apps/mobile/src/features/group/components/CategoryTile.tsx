import { categoryEmoji } from "@fairshare/core";
import { Text, View } from "react-native";

export function CategoryTile({ category, color }: { category?: string; color?: string }) {
  return (
    <View
      className="size-10 items-center justify-center rounded-md border-[1.5px] border-glass-border bg-transparent"
      style={color ? { borderColor: color } : undefined}
    >
      <Text className="text-lg">{categoryEmoji(category)}</Text>
    </View>
  );
}
