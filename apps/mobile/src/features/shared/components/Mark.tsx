import { markGeometry as g, markPalettes, type MarkVariant } from "@tsepi/theme";
import Svg, { Circle, G, Path, Rect } from "react-native-svg";
import { useScheme } from "#shared/hooks/useScheme";

export function Mark({
  size,
  variant,
  radius = 22,
}: {
  size: number;
  variant?: MarkVariant;
  radius?: number;
}) {
  const scheme = useScheme();
  const p = markPalettes[variant ?? (scheme === "dark" ? "dark" : "brand")];
  return (
    <Svg
      width={size}
      height={size}
      viewBox={g.viewBox}
      accessibilityRole="image"
      accessibilityLabel="Tsepi"
    >
      <Rect width={100} height={100} rx={radius} fill={p.bg} />
      <G transform={`translate(${50 - g.origin.x} ${50 - g.origin.y})`}>
        <Circle cx={g.coin.cx} cy={g.coin.cy} r={g.coin.r} fill={p.coin} />
        <Circle
          cx={g.coinRing.cx}
          cy={g.coinRing.cy}
          r={g.coinRing.r}
          fill="none"
          stroke={p.detail}
          strokeWidth={g.detailWidth}
        />
        <Path
          d={g.pocket}
          fill={p.bg}
          stroke={p.bg}
          strokeWidth={g.haloWidth}
          strokeLinejoin="round"
        />
        <Path d={g.pocket} fill={p.pocket} />
        <Path
          d={g.stitch}
          fill="none"
          stroke={p.detail}
          strokeWidth={g.detailWidth}
          strokeDasharray={g.stitchDash}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </G>
    </Svg>
  );
}
