import type { ReactNode } from "react";
import { ScrollView, View } from "react-native";
import { useFloatingBar } from "../hooks/useFloatingBar";
import { H1 } from "./H1";

export function TabPage({ title, children }: { title: string; children: ReactNode }) {
  const { contentPadding } = useFloatingBar();
  return (
    <ScrollView
      contentContainerClassName="gap-4 px-5 pt-4"
      contentContainerStyle={{ paddingBottom: contentPadding }}
    >
      <View className="min-h-11 justify-center">
        <H1>{title}</H1>
      </View>
      {children}
    </ScrollView>
  );
}
