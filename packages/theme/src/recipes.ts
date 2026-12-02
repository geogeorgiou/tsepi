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
      destructive: { root: "border-danger bg-danger", label: "text-on-danger" },
    },
    block: { true: { root: "w-full" } },
    disabled: { true: {} },
  },
  compoundVariants: [
    {
      intent: "destructive",
      disabled: true,
      class: {
        root: "border-glass-border bg-glass disabled:opacity-100",
        label: "text-fg-muted",
      },
    },
  ],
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

export const avatar = tv({
  slots: {
    root: "flex size-6 shrink-0 items-center justify-center rounded-full",
    label: "text-xs font-bold text-on-swatch",
  },
});

export const tag = tv({
  base: "overflow-hidden rounded-full px-2 text-xs font-semibold text-on-swatch",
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

const glassRadius = {
  lg: "rounded-lg",
  xl: "rounded-xl",
  "2xl": "rounded-2xl",
  full: "rounded-full",
} as const;

export const glassCard = tv({
  base: "flex flex-col overflow-hidden rounded-xl border border-glass-border bg-glass",
  variants: {
    radius: glassRadius,
    strong: { true: "bg-glass-strong" },
  },
});
export type GlassRadius = NonNullable<VariantProps<typeof glassCard>["radius"]>;

export const solidCard = tv({
  base: "flex flex-col overflow-hidden rounded-xl border border-border bg-surface",
  variants: {
    radius: glassRadius,
  },
});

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

export const navItem = tv({
  slots: {
    root: "flex h-11 min-w-13 flex-row items-center justify-center gap-3 rounded-full px-3",
    label: "text-md font-medium text-fg",
  },
  variants: {
    active: { true: { root: "bg-nav-active", label: "font-semibold" } },
  },
});

export const bar = tv({
  slots: {
    track: "h-2 overflow-hidden rounded-full bg-surface-alt",
    fill: "h-full rounded-full",
  },
});
