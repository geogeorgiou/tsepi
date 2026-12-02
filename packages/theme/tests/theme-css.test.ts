import { readFileSync } from "node:fs";
import { describe, expect, it } from "vite-plus/test";
import { toThemeCss } from "../src/css.ts";
import { actionButton, button, cn, glassCard, navItem, solidCard, text } from "../src/recipes.ts";
import { blur, orbs, palettes, swatches } from "../src/tokens.ts";

describe("theme.css", () => {
  it("is up to date with src/tokens.ts (run `pnpm --filter @tsepi/theme gen`)", () => {
    const committed = readFileSync(new URL("../theme.css", import.meta.url), "utf8");
    expect(committed).toBe(toThemeCss());
  });

  it("light and dark palettes define the same colours", () => {
    expect(Object.keys(palettes.dark).sort()).toEqual(Object.keys(palettes.light).sort());
  });

  it("defines the warning colours in both light and dark variants", () => {
    const css = toThemeCss();
    for (const scheme of ["light", "dark"]) {
      const block = css.match(new RegExp(`@variant ${scheme} \\{[\\s\\S]*?\\n\\s*\\}`))?.[0] ?? "";
      for (const name of ["warning", "warning-soft", "warning-border"]) {
        expect(block, `${scheme} --color-${name}`).toContain(`--color-${name}:`);
      }
    }
  });

  it("exposes the glass utilities: colours, blur radii, big radii and hero sizes", () => {
    const css = toThemeCss();
    for (const v of [
      "--color-glass: rgba(255, 255, 255, 0.55);",
      "--color-glass-strong:",
      "--color-glass-border:",
      "--color-glass-divider:",
      "--color-positive-soft:",
      "--color-nav-active:",
      "--color-scrim:",
      "--blur-md: 20px;",
      "--blur-lg: 24px;",
      "--blur-xl: 28px;",
      "--radius-xl: 24px;",
      "--radius-2xl: 32px;",
      "--text-3xl: 56px;",
      "--text-4xl: 72px;",
    ]) {
      expect(css).toContain(v);
    }
  });
});

describe("orbs", () => {
  it.each(Object.keys(palettes))("%s scheme draws 2–3 orbs", (scheme) => {
    const list = orbs[scheme as keyof typeof orbs];
    expect(list.length).toBeGreaterThanOrEqual(2);
    expect(list.length).toBeLessThanOrEqual(3);
  });

  it("blur values are numbers mobile can pass to BlurView", () => {
    expect(blur).toEqual({ md: 20, lg: 24, xl: 28 });
  });
});

type Rgba = [number, number, number, number];
const parse = (color: string): Rgba => {
  const m = color.match(/^rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)$/);
  if (m) return [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])];
  return [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16)).concat(1) as Rgba;
};
const alphaBlendOver = (top: string, bottom: string): string => {
  const [r, g, b, a] = parse(top);
  const [R, G, B] = parse(bottom);
  const mix = (x: number, y: number) =>
    Math.round(x * a + y * (1 - a))
      .toString(16)
      .padStart(2, "0");
  return `#${mix(r, R)}${mix(g, G)}${mix(b, B)}`;
};
const lum = (color: string) => {
  const [r, g, b] = parse(color)
    .slice(0, 3)
    .map((v) => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const contrast = (a: string, b: string) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
};

describe.each(Object.entries(palettes))(
  "%s palette meets WCAG contrast, so edits can't make text unreadable",
  (_, p) => {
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

    it.each(["fg", "fgMuted"] as const)("%s on glass over canvas ≥ 4.5:1", (fg) => {
      expect(contrast(p[fg], alphaBlendOver(p.glass, p.canvas))).toBeGreaterThanOrEqual(4.5);
    });

    it.each(["canvas", "glass"] as const)("warning text on its pill over %s ≥ 4.5:1", (under) => {
      const backdrop = under === "glass" ? alphaBlendOver(p.glass, p.canvas) : p.canvas;
      const pill = alphaBlendOver(p.warningSoft, backdrop);
      expect(contrast(p.warning, pill)).toBeGreaterThanOrEqual(4.5);
    });
  },
);

describe("swatches", () => {
  it.each(swatches)("white text on %s ≥ 4.5:1", (s) => {
    expect(contrast(palettes.light.onSwatch, s)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(palettes.dark.onSwatch, s)).toBeGreaterThanOrEqual(4.5);
  });
});

const hueAndSaturation = (color: string): [number, number] => {
  const [r, g, b] = parse(color)
    .slice(0, 3)
    .map((v) => v / 255) as [number, number, number];
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  const l = (max + min) / 2;
  if (d === 0) return [0, 0];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s];
};

describe("no green", () => {
  const colours = [
    ...Object.entries(palettes).flatMap(([scheme, p]) =>
      Object.entries(p).map(([name, c]) => [`${scheme}.${name}`, c] as const),
    ),
    ...swatches.map((c, i) => [`swatches[${i}]`, c] as const),
  ];

  it.each(colours)("%s (%s) has no green hue", (_, c) => {
    const [h, s] = hueAndSaturation(c);
    if (s > 0.15) expect(h < 75 || h > 165, `hue ${h.toFixed(0)}°`).toBe(true);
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

  it("strong glass swaps the fill instead of stacking two", () => {
    const strong = glassCard({ strong: true });
    expect(strong).toContain("bg-glass-strong");
    expect(strong).not.toMatch(/\bbg-glass\b(?!-)/);
    expect(glassCard()).toContain("border-glass-border");
  });

  it("glass radius variants replace the default radius", () => {
    expect(glassCard({ radius: "2xl" })).toContain("rounded-2xl");
    expect(glassCard({ radius: "2xl" })).not.toContain("rounded-xl");
  });

  it.each(["lg", "xl", "2xl", "full"] as const)(
    "solid fallback keeps the glass shape at radius %s",
    (radius) => {
      const shape = (cls: string) => cls.split(" ").filter((c) => c.startsWith("rounded-"));
      expect(shape(solidCard({ radius }))).toEqual(shape(glassCard({ radius })));
    },
  );

  it("active nav item gets the primary pill, inactive stays transparent", () => {
    expect(navItem({ active: true }).root()).toContain("bg-nav-active");
    expect(navItem().root()).not.toContain("bg-nav-active");
  });

  it("action button is a 48px circle with a 12px label", () => {
    const a = actionButton();
    expect(a.circle()).toContain("size-12");
    expect(a.circle()).toContain("rounded-full");
    expect(a.label()).toContain("text-xs");
  });

  it("shared glass recipes stay Uniwind-safe", () => {
    const all = [
      glassCard(),
      glassCard({ strong: true }),
      navItem({ active: true }).root(),
      navItem().label(),
      actionButton().root(),
      actionButton().circle(),
    ].join(" ");
    expect(all).not.toMatch(/\b(grid|hover:|dark:|backdrop-|cursor-)/);
  });
});
