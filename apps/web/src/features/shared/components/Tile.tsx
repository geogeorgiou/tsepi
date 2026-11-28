import { cn } from "@fairshare/theme/recipes";
import type { ReactNode } from "react";

/** Rounded square tile (group initials, category) on a swatch colour. Decorative. */
export function Tile({
  color,
  size = 40,
  children,
  className,
}: {
  color?: string;
  size?: number;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center rounded-[12px] text-xs font-bold text-on-swatch",
        className,
      )}
      style={{ width: size, height: size, background: color }}
    >
      {children}
    </span>
  );
}
