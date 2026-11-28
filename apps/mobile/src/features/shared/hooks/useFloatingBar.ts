import { useSafeAreaInsets } from "react-native-safe-area-context";

export function useFloatingBar(): { bottom: number; contentPadding: number } {
  const insets = useSafeAreaInsets();
  const bottom = Math.max(24, insets.bottom);
  return { bottom, contentPadding: bottom + 88 };
}
