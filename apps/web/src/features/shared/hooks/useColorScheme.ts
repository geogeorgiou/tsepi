import type { ColorScheme } from "@fairshare/theme";
import { useSyncExternalStore } from "react";

const darkQuery = "(prefers-color-scheme: dark)";
const subscribeScheme = (cb: () => void) => {
  const mq = matchMedia(darkQuery);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
export function useColorScheme(): ColorScheme {
  return useSyncExternalStore(
    subscribeScheme,
    () => (matchMedia(darkQuery).matches ? "dark" : "light"),
    () => "light",
  );
}
