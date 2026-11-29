import type { ColorScheme } from "@tsepi/theme";
import { useColorScheme } from "react-native";

export function useScheme(): ColorScheme {
  return useColorScheme() === "dark" ? "dark" : "light";
}
