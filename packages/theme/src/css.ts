import { blur, fontSize, palettes, radius, type Palette } from "./tokens.ts";

const kebab = (s: string) => s.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
const colorVars = (p: Palette, indent: string) =>
  Object.entries(p)
    .map(([k, v]) => `${indent}--color-${kebab(k)}: ${v.toLowerCase()};`)
    .join("\n");

/**
 * Tailwind v4 theme shared by web (Tailwind) and mobile (Uniwind).
 *
 * - `@theme` registers the utilities (`bg-surface`, `rounded-md`, `text-lg`) and wipes
 *   Tailwind's default colours, radii, font sizes and blurs so only ours exist
 *   (`backdrop-blur-lg` reads `--blur-lg`).
 * - `@layer theme` swaps the colour variables per scheme. `light`/`dark` are variants
 *   that both Uniwind and the web stylesheet define (system colour scheme).
 */
export function toThemeCss(): string {
  const px = (o: Record<string, number>, prefix: string) =>
    Object.entries(o)
      .map(([k, v]) => `  --${prefix}-${k}: ${v}px;`)
      .join("\n");

  return `/* GENERATED from src/tokens.ts by scripts/generate-css.ts — do not edit by hand. */

@theme {
  --color-*: initial;
${colorVars(palettes.light, "  ")}

  --radius-*: initial;
${px(radius, "radius")}

  --text-*: initial;
${px(fontSize, "text")}

  --blur-*: initial;
${px(blur, "blur")}
}

@layer theme {
  :root {
    @variant light {
${colorVars(palettes.light, "      ")}
    }
    @variant dark {
${colorVars(palettes.dark, "      ")}
    }
  }
}
`;
}
