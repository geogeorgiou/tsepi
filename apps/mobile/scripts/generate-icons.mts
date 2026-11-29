import { mkdirSync, writeFileSync } from "node:fs";
import { Resvg } from "@resvg/resvg-js";
import { markSvg, type MarkSvgOptions } from "@tsepi/theme";

const SIZE = 1024;
const ADAPTIVE_SAFE_ZONE_SCALE = 0.66;

const icons: Record<string, Omit<MarkSvgOptions, "size">> = {
  "icon.png": { variant: "brand" },
  "icon-dark.png": { variant: "dark" },
  "icon-tinted.png": { variant: "mono" },
  "adaptive-icon.png": { variant: "brand", scale: ADAPTIVE_SAFE_ZONE_SCALE },
  "monochrome.png": { knockout: { color: "#000000" }, scale: ADAPTIVE_SAFE_ZONE_SCALE },
  "splash-icon.png": { knockout: { color: "#FFFFFF" } },
};

const outDir = new URL("../assets/", import.meta.url);
mkdirSync(outDir, { recursive: true });

for (const [file, options] of Object.entries(icons)) {
  const svg = markSvg({ size: SIZE, ...options });
  const png = new Resvg(svg, { fitTo: { mode: "width", value: SIZE } }).render().asPng();
  writeFileSync(new URL(file, outDir), png);
  console.log(`assets/${file}`);
}
