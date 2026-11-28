import type { ColorScheme } from "@fairshare/theme";
import { useColorScheme } from "react-native";

export function useScheme(): ColorScheme {
  return useColorScheme() === "dark" ? "dark" : "light";
}
