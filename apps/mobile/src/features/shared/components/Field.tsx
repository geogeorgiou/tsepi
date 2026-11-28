import { text } from "@fairshare/theme/recipes";
import type { ReactNode } from "react";
import { Text, View } from "react-native";

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View className="gap-1">
      <Text className={text({ variant: "label" })}>{label}</Text>
      {children}
    </View>
  );
}
