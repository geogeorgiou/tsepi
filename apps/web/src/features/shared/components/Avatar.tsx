import { swatchFor } from "@tsepi/theme";
import { avatar, cn } from "@tsepi/theme/recipes";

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
