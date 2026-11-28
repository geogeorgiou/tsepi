import type { ColorScheme } from "@fairshare/theme";
import { useSyncExternalStore } from "react";

const darkQuery = "(prefers-color-scheme: dark)";
const subscribeScheme = (cb: () => void) => {
  const mq = matchMedia(darkQuery);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
/** The system colour scheme, for the few things CSS variables can't swap (orb colours). */
export function useColorScheme(): ColorScheme {
  return useSyncExternalStore(
    subscribeScheme,
    () => (matchMedia(darkQuery).matches ? "dark" : "light"),
    () => "light",
  );
}
