/**
 * Single source of truth for the look of both apps.
 * Numbers are unitless (RN wants numbers; web converts them to px).
 */
export const colors = {
  bg: "#F6F3EC", // warm paper
  surface: "#FFFFFF",
  surfaceAlt: "#EFEBE2",
  border: "#E2DDD2",
  text: "#1C2420",
  textMuted: "#6A716C",
  primary: "#2E6B4F", // forest green
  primaryText: "#FFFFFF",
  primarySoft: "#DDEBE3",
  accent: "#E8A33D", // amber
  positive: "#2F855A", // is owed
  negative: "#C2410C", // owes
  danger: "#B42318",
} as const;

/** Rotating palette for categories and member avatars. */
export const swatches = [
  "#2E6B4F",
  "#E8A33D",
  "#3E6FB0",
  "#B5527A",
  "#7A5CB8",
  "#4E9A9A",
  "#A0703A",
] as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { sm: 6, md: 10, lg: 16, pill: 999 } as const;
export const fontSize = { xs: 12, sm: 14, md: 16, lg: 20, xl: 26, xxl: 34 } as const;
export const fontWeight = { regular: "400", medium: "500", semibold: "600", bold: "700" } as const;

export const theme = { colors, swatches, space, radius, fontSize, fontWeight } as const;
export type Theme = typeof theme;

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

const kebab = (s: string) => s.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());

/** Web: emit tokens as CSS custom properties, e.g. --color-primary, --space-md. */
export function toCssVariables(t: Theme = theme): string {
  const lines: string[] = [];
  for (const [k, v] of Object.entries(t.colors)) lines.push(`--color-${kebab(k)}: ${v};`);
  for (const [k, v] of Object.entries(t.space)) lines.push(`--space-${k}: ${v}px;`);
  for (const [k, v] of Object.entries(t.radius)) lines.push(`--radius-${k}: ${v}px;`);
  for (const [k, v] of Object.entries(t.fontSize)) lines.push(`--font-${k}: ${v}px;`);
  return `:root{${lines.join("")}}`;
}
