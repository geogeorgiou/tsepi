import { text } from "@tsepi/theme/recipes";
import type { ReactNode } from "react";
import { Text } from "react-native";

export function H1({ children }: { children: ReactNode }) {
  return <Text className={text({ variant: "title" })}>{children}</Text>;
}
