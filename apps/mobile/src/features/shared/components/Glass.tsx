import { blur } from "@fairshare/theme";
import { glassCard, solidCard, type GlassRadius } from "@fairshare/theme/recipes";
import { BlurView } from "expo-blur";
import { createContext, useContext } from "react";
import { Platform, StyleSheet, View, type ViewProps } from "react-native";
import { useReduceTransparency } from "../hooks/useReduceTransparency";
import { useScheme } from "../hooks/useScheme";

const InsideGlass = createContext(false);

export function Glass({
  radius,
  strong,
  className,
  children,
  ...props
}: ViewProps & { radius?: GlassRadius; strong?: boolean; className?: string }) {
  const nested = useContext(InsideGlass);
  const reduce = useReduceTransparency();
  const scheme = useScheme();
  if (__DEV__ && nested) console.warn("Glass inside Glass: the inner one is plain.");

  const solid = reduce || Platform.OS === "android";
  const cls = nested
    ? className
    : solid
      ? solidCard({ radius, class: className })
      : glassCard({ radius, strong, class: className });

  return (
    <View className={cls} {...props}>
      {!nested && !solid && (
        <BlurView
          intensity={blur.lg}
          tint={scheme}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
      )}
      <InsideGlass.Provider value>{children}</InsideGlass.Provider>
    </View>
  );
}
