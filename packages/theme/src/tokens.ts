const light = {
  canvas: "#F2F5FA",
  surface: "#FFFFFF",
  surfaceAlt: "#E8EDF5",
  border: "#D6DDE8",
  fg: "#111A2E",
  fgMuted: "#556079",
  primary: "#C2410C",
  onPrimary: "#FFFFFF",
  primarySoft: "#FFF2EB",
  accent: "#2F6BFF",
  positive: "#1A5DC0",
  negative: "#BE1854",
  danger: "#B42318",
  onDanger: "#FFFFFF",
  dangerSoft: "rgba(180, 35, 24, 0.1)",
  dangerBorder: "rgba(180, 35, 24, 0.3)",
  onSwatch: "#FFFFFF",
  glass: "rgba(255, 255, 255, 0.55)",
  glassStrong: "rgba(255, 255, 255, 0.72)",
  glassBorder: "rgba(255, 255, 255, 0.9)",
  glassDivider: "#DCE2EC",
  positiveSoft: "rgba(26, 93, 192, 0.1)",
  navActive: "rgba(194, 65, 12, 0.14)",
  scrim: "rgba(0, 0, 0, 0.35)",
  warning: "#A14A08",
  warningSoft: "rgba(217, 119, 6, 0.12)",
  warningBorder: "rgba(217, 119, 6, 0.32)",
} as const;

export type ColorName = keyof typeof light;
export type Palette = Record<ColorName, string>;

const dark: Palette = {
  canvas: "#0B1222",
  surface: "#141C2E",
  surfaceAlt: "#1D2639",
  border: "#2E3A52",
  fg: "#EAF0FA",
  fgMuted: "#9DA8BE",
  primary: "#FF8A4C",
  onPrimary: "#2A1003",
  primarySoft: "#3A1F12",
  accent: "#5B8CFF",
  positive: "#8CC8FF",
  negative: "#FF8FA8",
  danger: "#FF7A6E",
  onDanger: "#2A0703",
  dangerSoft: "rgba(255, 122, 110, 0.14)",
  dangerBorder: "rgba(255, 122, 110, 0.34)",
  onSwatch: "#FFFFFF",
  glass: "rgba(255, 255, 255, 0.07)",
  glassStrong: "rgba(16, 24, 44, 0.55)",
  glassBorder: "rgba(255, 255, 255, 0.14)",
  glassDivider: "rgba(255, 255, 255, 0.1)",
  positiveSoft: "rgba(140, 200, 255, 0.16)",
  navActive: "rgba(255, 138, 76, 0.34)",
  scrim: "rgba(0, 0, 0, 0.55)",
  warning: "#FBBF24",
  warningSoft: "rgba(251, 191, 36, 0.12)",
  warningBorder: "rgba(251, 191, 36, 0.32)",
};

export const palettes = { light, dark } as const;
export type ColorScheme = keyof typeof palettes;

export const swatches = [
  "#5A5FC8",
  "#9C6414",
  "#3E6FB0",
  "#B5527A",
  "#8A5A00",
  "#7A5CB8",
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
    { color: "#FF7A3D", size: 340, x: 0.2, y: 110, blur: 70, opacity: 0.5 },
    { color: "#2F6BFF", size: 280, x: 0.95, y: 290, blur: 80, opacity: 0.5 },
    { color: "#C026D3", size: 300, x: 0.5, y: 670, blur: 90, opacity: 0.5 },
  ],
  light: [
    { color: "#FFB088", size: 340, x: 0.2, y: 110, blur: 70, opacity: 0.6 },
    { color: "#8DB0FF", size: 280, x: 0.95, y: 290, blur: 80, opacity: 0.6 },
    { color: "#F0ABFC", size: 300, x: 0.5, y: 670, blur: 90, opacity: 0.6 },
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
