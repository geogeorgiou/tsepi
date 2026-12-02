import { type Language, languageOption } from "@tsepi/i18n";
import { cn } from "@tsepi/theme/recipes";

export function Flag({
  language,
  size = 24,
  decorative,
  className,
}: {
  language: Language;
  size?: number;
  decorative?: boolean;
  className?: string;
}) {
  const { flag, nativeName } = languageOption(language);
  return (
    <svg
      width={size}
      height={size}
      viewBox={flag.viewBox}
      preserveAspectRatio={flag.squareCrop}
      {...(decorative ? { "aria-hidden": true } : { role: "img", "aria-label": nativeName })}
      className={cn("shrink-0 overflow-hidden rounded-full", className)}
    >
      {flag.shapes.map((s, i) =>
        s.kind === "rect" ? (
          <rect key={i} x={s.x} y={s.y} width={s.width} height={s.height} fill={s.fill} />
        ) : (
          <path key={i} d={s.d} fill="none" stroke={s.stroke} strokeWidth={s.strokeWidth} />
        ),
      )}
    </svg>
  );
}
