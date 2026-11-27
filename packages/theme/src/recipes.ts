/**
 * Class recipes shared by web (<div>, <button>) and mobile (<View>, <Pressable>).
 *
 * Rules for this file:
 * - Only classes Uniwind supports on React Native: no grid, hover, cursor or other web-only
 *   utilities. Web adds those itself at the call site, e.g. `cn(button(), "cursor-pointer")`.
 * - Say `flex` explicitly when a layout matters: RN views are flex by default, divs are not.
 * - Slots exist because RN can't style text through a container: the web applies
 *   `root` and `label` to one element, mobile puts `label` on the inner <Text>.
 */
import { cn, tv, type VariantProps } from "tailwind-variants";

export { cn };

export const text = tv({
  base: "text-fg",
  variants: {
    variant: {
      title: "text-xl font-bold tracking-tight",
      h2: "text-md font-bold",
      body: "text-md",
      strong: "text-md font-semibold",
      muted: "text-sm text-fg-muted",
      label: "text-sm font-medium text-fg-muted",
      caption: "text-xs text-fg-muted",
      link: "text-md font-semibold text-primary",
    },
  },
  defaultVariants: { variant: "body" },
});

export const row = tv({
  base: "flex flex-row items-center gap-2",
  variants: { between: { true: "justify-between" }, wrap: { true: "flex-wrap" } },
});

export const card = tv({
  base: "flex flex-col gap-3 rounded-lg border border-border bg-surface p-4",
});

export const button = tv({
  slots: {
    root: "flex items-center justify-center rounded-md border border-border bg-surface px-4 py-2.5 active:opacity-80 disabled:opacity-45",
    label: "text-md font-semibold text-fg",
  },
  variants: {
    intent: {
      default: {},
      primary: { root: "border-primary bg-primary", label: "text-on-primary" },
      ghost: { root: "border-transparent bg-transparent" },
      danger: { root: "border-transparent bg-transparent", label: "text-danger" },
    },
    block: { true: { root: "w-full" } },
  },
  defaultVariants: { intent: "default" },
});
export type ButtonIntent = NonNullable<VariantProps<typeof button>["intent"]>;

export const input = tv({
  base: "w-full rounded-md border border-border bg-surface px-3 py-2.5 text-md text-fg focus:border-primary",
});

export const chip = tv({
  slots: {
    root: "rounded-full border border-border bg-surface-alt px-3 py-1.5",
    label: "text-sm text-fg",
  },
  variants: {
    selected: {
      true: { root: "border-primary bg-primary-soft", label: "font-semibold text-primary" },
    },
  },
});

/** Background colour comes from `swatchFor(name)` as an inline style. */
export const avatar = tv({
  slots: {
    root: "flex size-6 shrink-0 items-center justify-center rounded-full",
    label: "text-xs font-bold text-on-swatch",
  },
});

/** Category pill; background from `swatchAt(i)` as an inline style. */
export const tag = tv({
  base: "overflow-hidden rounded-full px-2 text-xs font-semibold text-on-swatch",
});

export const brandMark = tv({
  slots: {
    root: "flex size-8 items-center justify-center rounded-md bg-primary",
    label: "text-md font-bold text-on-primary",
  },
});

export const stat = tv({
  slots: {
    root: "flex flex-col gap-0.5 rounded-lg border border-border bg-surface p-4",
    label: "text-sm text-fg-muted",
    value: "text-lg font-bold tracking-tight text-fg",
    sub: "text-xs text-fg-muted",
  },
  variants: {
    hero: {
      true: {
        root: "border-primary bg-primary",
        label: "text-primary-soft",
        value: "text-2xl text-on-primary",
      },
    },
  },
});

export const balance = tv({
  base: "mt-1 text-sm font-semibold",
  variants: {
    tone: { positive: "text-positive", negative: "text-negative", settled: "text-fg-muted" },
  },
});
export const balanceTone = (cents: number) =>
  cents > 0 ? "positive" : cents < 0 ? "negative" : "settled";

export const listItem = tv({
  base: "flex flex-row items-center gap-3 border-t border-border py-3",
  variants: { first: { true: "border-t-0" } },
});

/** Radius variants shared by `glassCard` and its solid stand-in, so both keep the same shape. */
const glassRadius = {
  lg: "rounded-lg",
  xl: "rounded-xl",
  "2xl": "rounded-2xl",
  full: "rounded-full",
} as const;

/**
 * Frosted glass surface. The platform `Glass` component adds the blur (web: `backdrop-blur-lg`
 * plus fallbacks; mobile: expo-blur) and the solid fallback. Never put glass inside glass.
 */
export const glassCard = tv({
  base: "flex flex-col overflow-hidden rounded-xl border border-glass-border bg-glass",
  variants: {
    radius: glassRadius,
    /** Denser fill: tab bar, floating buttons. */
    strong: { true: "bg-glass-strong" },
  },
});
export type GlassRadius = NonNullable<VariantProps<typeof glassCard>["radius"]>;

/** Solid stand-in for glass when transparency is reduced: same shape, opaque colours. */
export const solidCard = tv({
  base: "flex flex-col overflow-hidden rounded-xl border border-border bg-surface",
  variants: {
    radius: glassRadius,
  },
});

/**
 * Round quick action: 48px circle with an icon, 12px label below. The default circle is only a
 * shape: put it on the platform `Glass` (radius "full"), which supplies the surface and fallback.
 */
export const actionButton = tv({
  slots: {
    root: "flex w-18 flex-col items-center gap-2 active:opacity-80 disabled:opacity-45",
    circle: "flex size-12 items-center justify-center rounded-full",
    label: "text-xs font-medium text-fg",
  },
  variants: {
    intent: {
      default: {},
      primary: { circle: "border border-primary bg-primary" },
    },
  },
  defaultVariants: { intent: "default" },
});

/** Tab bar / side nav item: 44px tall; the active item sits on a green pill. */
export const navItem = tv({
  slots: {
    root: "flex h-11 min-w-13 flex-row items-center justify-center gap-3 rounded-full px-3",
    label: "text-md font-medium text-fg",
  },
  variants: {
    active: { true: { root: "bg-nav-active", label: "font-semibold" } },
  },
});

/** Fill width + colour are inline styles. */
export const bar = tv({
  slots: {
    track: "h-2 overflow-hidden rounded-full bg-surface-alt",
    fill: "h-full rounded-full",
  },
});
