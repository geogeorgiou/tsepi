/**
 * Single source of truth for the look of both apps.
 *
 * Colours are semantic and come in a light and a dark palette with the same keys.
 * `scripts/generate-css.ts` turns this file into `theme.css`, which Tailwind (web) and
 * Uniwind (mobile) both import, so `bg-surface` / `text-fg-muted` mean the same thing
 * everywhere. Spacing uses Tailwind's default 4px scale (p-1 = 4, p-4 = 16, …).
 */

const light = {
  canvas: "#F6F3EC", // warm paper: the page/screen background
  surface: "#FFFFFF", // cards, inputs
  surfaceAlt: "#EFEBE2", // sidebar, chips, bar tracks
  border: "#E2DDD2",
  fg: "#1C2420", // body text
  fgMuted: "#626963",
  primary: "#2E6B4F", // forest green
  onPrimary: "#FFFFFF",
  primarySoft: "#DDEBE3",
  accent: "#E8A33D", // amber
  positive: "#2F855A", // is owed
  negative: "#C2410C", // owes
  danger: "#B42318",
  onSwatch: "#FFFFFF", // text on avatar / category swatches
  // Frosted glass: translucent panels over the orbs. Text on `glass` is checked against
  // `glass` composited over `canvas`.
  glass: "rgba(255, 255, 255, 0.55)",
  glassStrong: "rgba(255, 255, 255, 0.7)", // tab bar, floating buttons, no-blur fallback
  glassBorder: "rgba(255, 255, 255, 0.9)", // 1px hairline
  glassDivider: "#E2DDD2", // rows inside a glass card
  positiveSoft: "#DDEBE3", // "you get back" pill
  navActive: "rgba(46, 107, 79, 0.16)", // active nav pill
  scrim: "rgba(0, 0, 0, 0.35)", // dims the page behind a modal sheet or dialog
} as const;

export type ColorName = keyof typeof light;
export type Palette = Record<ColorName, string>;

const dark: Palette = {
  canvas: "#141917",
  surface: "#1C2320",
  surfaceAlt: "#252E2A",
  border: "#34403A",
  fg: "#ECE9E2",
  fgMuted: "#A1A9A4",
  primary: "#6CC197",
  onPrimary: "#0F1F17",
  primarySoft: "#1E3A2C",
  accent: "#F0B357",
  positive: "#6CD39A",
  negative: "#F59162",
  danger: "#F47A6E",
  onSwatch: "#FFFFFF",
  glass: "rgba(255, 255, 255, 0.07)",
  glassStrong: "rgba(28, 35, 32, 0.55)",
  glassBorder: "rgba(255, 255, 255, 0.14)",
  glassDivider: "rgba(255, 255, 255, 0.1)",
  positiveSoft: "rgba(108, 211, 154, 0.16)",
  navActive: "rgba(108, 193, 151, 0.32)",
  scrim: "rgba(0, 0, 0, 0.55)",
};

export const palettes = { light, dark } as const;
export type ColorScheme = keyof typeof palettes;

/** Rotating palette for categories and member avatars. Each keeps white text ≥ 4.5:1 and stays visible on both canvases. */
export const swatches = [
  "#3A7A5C", // green
  "#9C6414", // amber
  "#3E6FB0", // blue
  "#B5527A", // rose
  "#7A5CB8", // violet
  "#327A7A", // teal
  "#B4483A", // brick
] as const;

/** px. Exposed as `rounded-sm … rounded-2xl` (`rounded-full` is Tailwind's built-in pill). */
export const radius = { sm: 6, md: 10, lg: 16, xl: 24, "2xl": 32 } as const;

/** px. Exposed as `text-xs … text-4xl`. T-shirt names so class merging recognises them as sizes. */
export const fontSize = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 20,
  xl: 26,
  "2xl": 34,
  "3xl": 56, // mobile hero balance
  "4xl": 72, // web hero balance
} as const;

/**
 * Backdrop blur radii in px. Web: `--blur-*` theme variables (`backdrop-blur-lg`).
 * Mobile: the number is passed to expo-blur's `BlurView` as `intensity`.
 */
export const blur = { md: 20, lg: 24, xl: 28 } as const;

/**
 * A soft blurred circle of colour drawn behind the glass.
 * `x` is the centre as a fraction of the container width (so it adapts to any width),
 * `y` the centre in px from the top, `size` the diameter and `blur` the softness, both px.
 * Sizes are for a ~390px phone; web scales them up.
 */
export interface Orb {
  color: string;
  size: number;
  x: number;
  y: number;
  blur: number;
  opacity: number;
}

/** 2–3 orbs per scheme in `primary`, `accent` and swatch blue. Hidden when transparency is reduced. */
export const orbs: Record<"light" | "dark", readonly Orb[]> = {
  dark: [
    { color: "#6CC197", size: 340, x: 0.2, y: 110, blur: 70, opacity: 0.5 },
    { color: "#F0B357", size: 280, x: 0.95, y: 290, blur: 80, opacity: 0.5 },
    { color: "#3E6FB0", size: 300, x: 0.5, y: 670, blur: 90, opacity: 0.5 },
  ],
  light: [
    { color: "#6CC197", size: 340, x: 0.2, y: 110, blur: 70, opacity: 0.55 },
    { color: "#E8A33D", size: 280, x: 0.95, y: 290, blur: 80, opacity: 0.55 },
    { color: "#3E6FB0", size: 300, x: 0.5, y: 670, blur: 90, opacity: 0.35 },
  ],
};

/** Stable colour for a string (member name, category). */
export function swatchFor(key: string): string {
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return swatches[h % swatches.length]!;
}

/** Colour by position — use for ordered lists (e.g. a group's categories) so neighbours never clash. */
export function swatchAt(index: number): string {
  return swatches[((index % swatches.length) + swatches.length) % swatches.length]!;
}
