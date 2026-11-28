import { useSafeAreaInsets } from "react-native-safe-area-context";

/**
 * Where floating bars sit: 24px up, or on the home-indicator inset when that is taller.
 * `contentPadding` is the scroll padding that keeps the last item clear of a 64px bar (~112px).
 */
export function useFloatingBar(): { bottom: number; contentPadding: number } {
  const insets = useSafeAreaInsets();
  const bottom = Math.max(24, insets.bottom);
  return { bottom, contentPadding: bottom + 88 };
}
