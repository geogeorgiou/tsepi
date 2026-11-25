import { readFileSync } from "node:fs";
import { describe, expect, it } from "vite-plus/test";
import { toThemeCss } from "../src/css.ts";
import { button, cn, text } from "../src/recipes.ts";
import { palettes, swatches } from "../src/tokens.ts";

describe("theme.css", () => {
  it("is up to date with src/tokens.ts (run `pnpm --filter @fairshare/theme gen`)", () => {
    const committed = readFileSync(new URL("../theme.css", import.meta.url), "utf8");
    expect(committed).toBe(toThemeCss());
  });

  it("light and dark palettes define the same colours", () => {
    expect(Object.keys(palettes.dark).sort()).toEqual(Object.keys(palettes.light).sort());
  });
});

// WCAG relative luminance contrast, so palette edits can't silently become unreadable.
const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const contrast = (a: string, b: string) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
};

describe.each(Object.entries(palettes))("%s palette contrast", (_, p) => {
  it.each([
    ["fg", "canvas", 7],
    ["fg", "surface", 7],
    ["fgMuted", "surface", 4.5],
    ["fgMuted", "surfaceAlt", 4.5],
    ["onPrimary", "primary", 4.5],
    ["primarySoft", "primary", 4.5],
    ["primary", "primarySoft", 4.5],
    ["primary", "surface", 4.5],
    ["positive", "surface", 4.5],
    ["negative", "surface", 4.5],
    ["danger", "surface", 4.5],
  ] as const)("%s on %s ≥ %d:1", (fg, bg, min) => {
    expect(contrast(p[fg], p[bg])).toBeGreaterThanOrEqual(min);
  });
});

describe("swatches", () => {
  it.each(swatches)("white text on %s ≥ 4.5:1", (s) => {
    expect(contrast(palettes.light.onSwatch, s)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(palettes.dark.onSwatch, s)).toBeGreaterThanOrEqual(4.5);
  });
});

describe("recipes", () => {
  it("custom font sizes merge as sizes, not colours", () => {
    expect(cn("text-sm text-fg-muted", "text-lg")).toBe("text-fg-muted text-lg");
    expect(text({ variant: "muted", class: "text-xs" })).toBe("text-fg-muted text-xs");
  });

  it("variant overrides replace base colours", () => {
    const b = button({ intent: "primary" });
    expect(b.root()).toContain("bg-primary");
    expect(b.root()).not.toContain("bg-surface");
    expect(b.label()).toContain("text-on-primary");
    expect(b.label()).not.toContain("text-fg");
  });
});
