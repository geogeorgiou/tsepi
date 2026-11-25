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

/** px. Exposed as `rounded-sm|md|lg` (`rounded-full` is Tailwind's built-in pill). */
export const radius = { sm: 6, md: 10, lg: 16 } as const;

/** px. Exposed as `text-xs … text-2xl`. T-shirt names so class merging recognises them as sizes. */
export const fontSize = { xs: 12, sm: 14, md: 16, lg: 20, xl: 26, "2xl": 34 } as const;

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
