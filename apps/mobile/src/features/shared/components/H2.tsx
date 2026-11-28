import { text } from "@fairshare/theme/recipes";
import type { ReactNode } from "react";
import { Text } from "react-native";

export function H2({ children }: { children: ReactNode }) {
  return <Text className={text({ variant: "h2" })}>{children}</Text>;
}
