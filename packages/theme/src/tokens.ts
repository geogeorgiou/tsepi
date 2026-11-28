const light = {
  canvas: "#F6F3EC",
  surface: "#FFFFFF",
  surfaceAlt: "#EFEBE2",
  border: "#E2DDD2",
  fg: "#1C2420",
  fgMuted: "#626963",
  primary: "#2E6B4F",
  onPrimary: "#FFFFFF",
  primarySoft: "#DDEBE3",
  accent: "#E8A33D",
  positive: "#2F855A",
  negative: "#C2410C",
  danger: "#B42318",
  onSwatch: "#FFFFFF",
  glass: "rgba(255, 255, 255, 0.55)",
  glassStrong: "rgba(255, 255, 255, 0.7)",
  glassBorder: "rgba(255, 255, 255, 0.9)",
  glassDivider: "#E2DDD2",
  positiveSoft: "#DDEBE3",
  navActive: "rgba(46, 107, 79, 0.16)",
  scrim: "rgba(0, 0, 0, 0.35)",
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

export const swatches = [
  "#3A7A5C",
  "#9C6414",
  "#3E6FB0",
  "#B5527A",
  "#7A5CB8",
  "#327A7A",
  "#B4483A",
] as const;

export const radius = { sm: 6, md: 10, lg: 16, xl: 24, "2xl": 32 } as const;

export const fontSize = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 20,
  xl: 26,
  "2xl": 34,
  "3xl": 56,
  "4xl": 72,
} as const;

export const blur = { md: 20, lg: 24, xl: 28 } as const;

export interface Orb {
  color: string;
  size: number;
  x: number;
  y: number;
  blur: number;
  opacity: number;
}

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

export function swatchFor(key: string): string {
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return swatches[h % swatches.length]!;
}

export function swatchAt(index: number): string {
  return swatches[((index % swatches.length) + swatches.length) % swatches.length]!;
}
