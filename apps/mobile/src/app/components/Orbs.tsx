import { orbs } from "@fairshare/theme";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import Svg, { Circle, Defs, RadialGradient, Stop } from "react-native-svg";
import { useReduceTransparency } from "#shared/hooks/useReduceTransparency";
import { useScheme } from "#shared/hooks/useScheme";

/**
 * Soft circles of colour behind the glass, drawn as SVG radial gradients (RN has no CSS blur).
 * Put it first inside a `relative` full-screen container. Decorative: ignores touches, hidden
 * from screen readers, and gone when transparency is reduced.
 */
export function Orbs() {
  const scheme = useScheme();
  const reduce = useReduceTransparency();
  const { width } = useWindowDimensions();
  if (reduce) return null;
  return (
    <View
      style={[StyleSheet.absoluteFill, { pointerEvents: "none" }]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      className="overflow-hidden"
    >
      <Svg width="100%" height="100%">
        <Defs>
          {orbs[scheme].map((o, i) => {
            const r = o.size / 2 + o.blur;
            const core = Math.max(0, (o.size / 2 - o.blur) / r);
            return (
              <RadialGradient key={i} id={`orb${i}`} cx="50%" cy="50%" r="50%">
                <Stop offset={0} stopColor={o.color} stopOpacity={o.opacity} />
                <Stop offset={core} stopColor={o.color} stopOpacity={o.opacity * 0.85} />
                <Stop offset={1} stopColor={o.color} stopOpacity={0} />
              </RadialGradient>
            );
          })}
        </Defs>
        {orbs[scheme].map((o, i) => (
          <Circle
            key={i}
            cx={o.x * width}
            cy={o.y}
            r={o.size / 2 + o.blur}
            fill={`url(#orb${i})`}
          />
        ))}
      </Svg>
    </View>
  );
}
