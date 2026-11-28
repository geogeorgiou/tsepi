import { text } from "@fairshare/theme/recipes";
import type { ReactNode } from "react";
import { Text } from "react-native";

export function Muted({ children, className }: { children: ReactNode; className?: string }) {
  return <Text className={text({ variant: "muted", class: className })}>{children}</Text>;
}
