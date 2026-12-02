import { type Language, languageOption } from "@tsepi/i18n";
import { View } from "react-native";
import Svg, { Path, Rect } from "react-native-svg";

export function Flag({ language, size = 24 }: { language: Language; size?: number }) {
  const { flag, nativeName } = languageOption(language);
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={nativeName}
      className="overflow-hidden rounded-full"
      style={{ width: size, height: size }}
    >
      <Svg width={size} height={size} viewBox={flag.viewBox} preserveAspectRatio={flag.squareCrop}>
        {flag.shapes.map((s, i) =>
          s.kind === "rect" ? (
            <Rect key={i} x={s.x} y={s.y} width={s.width} height={s.height} fill={s.fill} />
          ) : (
            <Path key={i} d={s.d} fill="none" stroke={s.stroke} strokeWidth={s.strokeWidth} />
          ),
        )}
      </Svg>
    </View>
  );
}
