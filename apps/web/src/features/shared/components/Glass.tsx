/**
 * Web twins of apps/mobile/src/ui.tsx. Styling comes from the shared recipes in
 * @fairshare/theme/recipes; web-only extras (hover, grid) are added here.
 */
import { cn, glassCard, type GlassRadius } from "@fairshare/theme/recipes";
import { createContext, useContext, type HTMLAttributes } from "react";

const InsideGlass = createContext(false);

/**
 * Frosted glass panel: translucent fill, white hairline, backdrop blur. Clips to its radius.
 * Fallbacks are CSS (styles.css): reduced transparency → solid `surface` + `border`; no
 * `backdrop-filter` support → `glassStrong` fill. Never nest glass: an inner Glass renders as a
 * plain box so blurs don't stack.
 */
export function Glass({
  radius,
  strong,
  className,
  children,
  as: Tag = "div",
  ...props
}: HTMLAttributes<HTMLElement> & {
  radius?: GlassRadius;
  strong?: boolean;
  as?: "div" | "section" | "aside" | "nav" | "form" | "header";
}) {
  const nested = useContext(InsideGlass);
  if (import.meta.env.DEV && nested) console.warn("Glass inside Glass: the inner one is plain.");
  return (
    <Tag
      className={
        nested
          ? cn("flex flex-col", className)
          : cn(
              glassCard({ radius, strong }),
              "backdrop-blur-lg backdrop-saturate-150",
              "no-backdrop:bg-glass-strong",
              "reduce-transparency:border-border reduce-transparency:bg-surface reduce-transparency:backdrop-blur-none",
              className,
            )
      }
      {...props}
    >
      <InsideGlass.Provider value>{children}</InsideGlass.Provider>
    </Tag>
  );
}
