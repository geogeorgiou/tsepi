import { markGeometry as g, markPalettes, type MarkVariant } from "@tsepi/theme";
import { useColorScheme } from "#shared/hooks/useColorScheme";

export function Mark({
  size,
  variant,
  radius = 22,
  className,
}: {
  size: number;
  variant?: MarkVariant;
  radius?: number;
  className?: string;
}) {
  const scheme = useColorScheme();
  const p = markPalettes[variant ?? (scheme === "dark" ? "dark" : "brand")];
  return (
    <svg
      width={size}
      height={size}
      viewBox={g.viewBox}
      role="img"
      aria-label="Tsepi"
      className={className}
    >
      <rect width={100} height={100} rx={radius} fill={p.bg} />
      <g transform={`translate(${50 - g.origin.x} ${50 - g.origin.y})`}>
        <circle cx={g.coin.cx} cy={g.coin.cy} r={g.coin.r} fill={p.coin} />
        <circle
          cx={g.coinRing.cx}
          cy={g.coinRing.cy}
          r={g.coinRing.r}
          fill="none"
          stroke={p.detail}
          strokeWidth={g.detailWidth}
        />
        <path
          d={g.pocket}
          fill={p.bg}
          stroke={p.bg}
          strokeWidth={g.haloWidth}
          strokeLinejoin="round"
        />
        <path d={g.pocket} fill={p.pocket} />
        <path
          d={g.stitch}
          fill="none"
          stroke={p.detail}
          strokeWidth={g.detailWidth}
          strokeDasharray={g.stitchDash}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}
