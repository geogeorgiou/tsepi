import { useHydrated } from "@tsepi/core/react";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";

const SPLASH_FALLBACK_HIDE_MS = 3000;

export function HideSplashWhenHydrated() {
  const hydrated = useHydrated();
  useEffect(() => {
    if (hydrated) {
      void SplashScreen.hideAsync();
      return;
    }
    const fallback = setTimeout(() => void SplashScreen.hideAsync(), SPLASH_FALLBACK_HIDE_MS);
    return () => clearTimeout(fallback);
  }, [hydrated]);
  return null;
}
