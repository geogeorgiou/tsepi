import { blur } from "@tsepi/theme";
import { cn, glassCard, solidCard, type GlassRadius } from "@tsepi/theme/recipes";
import { BlurView } from "expo-blur";
import { createContext, useContext } from "react";
import { Platform, StyleSheet, View, type ViewProps } from "react-native";
import { useReduceTransparency } from "../hooks/useReduceTransparency";
import { useScheme } from "../hooks/useScheme";

const InsideGlass = createContext(false);

export function Glass({
  radius,
  strong,
  flatBottom,
  className,
  children,
  ...props
}: ViewProps & {
  radius?: GlassRadius;
  strong?: boolean;
  flatBottom?: boolean;
  className?: string;
}) {
  const nested = useContext(InsideGlass);
  const reduce = useReduceTransparency();
  const scheme = useScheme();
  if (__DEV__ && nested) console.warn("Glass inside Glass: the inner one is plain.");

  const solid = reduce || Platform.OS === "android";
  const card = (cls?: string) =>
    solid ? solidCard({ radius, class: cls }) : glassCard({ radius, strong, class: cls });
  const cls = nested ? className : card(cn(flatBottom && "rounded-b-none border-0", className));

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
      {!nested && flatBottom && (
        <View
          pointerEvents="none"
          className={card("absolute inset-0 rounded-b-none border-b-0 bg-transparent")}
        />
      )}
    </View>
  );
}
