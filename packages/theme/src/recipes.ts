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

/** Fill width + colour are inline styles. */
export const bar = tv({
  slots: {
    track: "h-2 overflow-hidden rounded-full bg-surface-alt",
    fill: "h-full rounded-full",
  },
});
