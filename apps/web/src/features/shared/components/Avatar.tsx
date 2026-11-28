import { swatchFor } from "@fairshare/theme";
import { avatar, cn } from "@fairshare/theme/recipes";

/** Round initial in the member's swatch colour. `size` in px (default 24). Decorative. */
export function Avatar({
  name,
  size = 24,
  className,
}: {
  name: string;
  size?: number;
  className?: string;
}) {
  const a = avatar();
  return (
    <span
      aria-hidden="true"
      className={cn(a.root(), a.label(), className)}
      style={{
        background: swatchFor(name),
        width: size,
        height: size,
        fontSize: Math.round(size * 0.36),
      }}
    >
      {name.slice(0, 1).toUpperCase()}
    </span>
  );
}
