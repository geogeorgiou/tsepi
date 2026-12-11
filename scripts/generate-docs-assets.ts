import { readFileSync, writeFileSync } from "node:fs";
import { markSvg } from "../packages/theme/src/brand.ts";
import { orbs, palettes } from "../packages/theme/src/tokens.ts";

const p = palettes.dark;
const [orange, blue, magenta] = orbs.dark.map((orb) => orb.color);
const FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
const W = 976;

const escape = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const canvas = (h: number, glows: string, blur: number) =>
  [
    `<defs>`,
    `<clipPath id="card"><rect width="${W}" height="${h}" rx="24"/></clipPath>`,
    `<filter id="soft" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="${blur}"/></filter>`,
    `</defs>`,
    `<g clip-path="url(#card)">`,
    `<rect width="${W}" height="${h}" fill="${p.canvas}"/>`,
    `<g filter="url(#soft)">${glows}</g>`,
    `<rect x="0.5" y="0.5" width="${W - 1}" height="${h - 1}" rx="24" fill="none" stroke="#FFFFFF" stroke-opacity="0.14"/>`,
    `</g>`,
  ].join("\n");

const open = (h: number, label: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${h}" viewBox="0 0 ${W} ${h}" role="img" aria-label="${escape(label)}">`;

const TAGLINE = "Split shared expenses. No ads, no paywall.";

function bannerSvg(): string {
  const h = 220;
  const mark = markSvg({ size: 112, radius: 22 }).replace("<svg ", '<svg x="232" y="54" ');
  return [
    open(h, `Tsepi: the coin-and-pocket logo next to the name and the tagline '${TAGLINE}'`),
    canvas(
      h,
      [
        `<circle cx="150" cy="40" r="140" fill="${orange}" opacity="0.5"/>`,
        `<circle cx="900" cy="150" r="120" fill="${blue}" opacity="0.5"/>`,
        `<circle cx="560" cy="270" r="130" fill="${magenta}" opacity="0.45"/>`,
      ].join(""),
      48,
    ),
    mark,
    `<g font-family="${FONT}">`,
    `<text x="372" y="118" font-size="64" font-weight="700" fill="${p.fg}" letter-spacing="-1">Tsepi</text>`,
    `<text x="374" y="152" font-size="20" fill="${p.fgMuted}">${TAGLINE}</text>`,
    `</g>`,
    `</svg>`,
    "",
  ].join("\n");
}

interface Node {
  name: string;
  pkg: string;
  stack: string;
  chip: string;
  color: string;
}

const apps: Node[] = [
  {
    name: "web",
    pkg: "@tsepi/web",
    stack: "React 19 · Vite+ · Tailwind v4",
    chip: "localStorage",
    color: p.accent,
  },
  {
    name: "mobile",
    pkg: "@tsepi/mobile",
    stack: "React Native · Expo SDK 58 · Uniwind",
    chip: "AsyncStorage",
    color: p.primary,
  },
];

const packages: Node[] = [
  {
    name: "core",
    pkg: "@tsepi/core",
    stack: "Money, split, store, hooks",
    chip: "zod · zustand",
    color: p.positive,
  },
  {
    name: "i18n",
    pkg: "@tsepi/i18n",
    stack: "UI copy: English, Greek",
    chip: "i18next",
    color: p.negative,
  },
  {
    name: "theme",
    pkg: "@tsepi/theme",
    stack: "Tokens, recipes, theme.css",
    chip: "tailwind-variants",
    color: p.warning,
  },
];

const LEFT = 140;
const RIGHT = 936;
const GAP = { apps: 76, packages: 38 };
const CARD_H = 120;
const APP_Y = 70;
const PKG_Y = 300;

const cardWidth = (count: number, gap: number) => (RIGHT - LEFT - gap * (count - 1)) / count;

const card = (node: Node, x: number, y: number, width: number) => {
  const chipW = Math.round(node.chip.length * 6.4 + 24);
  return [
    `<g transform="translate(${x} ${y})">`,
    `<rect width="${width}" height="${CARD_H}" rx="16" fill="#FFFFFF" fill-opacity="0.07" stroke="#FFFFFF" stroke-opacity="0.14"/>`,
    `<rect x="0" y="22" width="4" height="34" rx="2" fill="${node.color}"/>`,
    `<text x="24" y="44"><tspan font-size="22" font-weight="700" fill="${p.fg}">${node.name}</tspan><tspan dx="12" font-size="13" fill="${p.fgMuted}">${node.pkg}</tspan></text>`,
    `<text x="24" y="72" font-size="14" fill="${p.fg}">${node.stack}</text>`,
    `<rect x="24" y="86" width="${chipW}" height="22" rx="11" fill="${node.color}" fill-opacity="0.16"/>`,
    `<text x="${24 + chipW / 2}" y="101" font-size="12" fill="${node.color}" text-anchor="middle">${node.chip}</text>`,
    `</g>`,
  ].join("\n");
};

const OVERVIEW_LABEL =
  "Tsepi monorepo layers. Two apps, web (React 19, Vite+, Tailwind v4, localStorage) and mobile (React Native, Expo, Uniwind, AsyncStorage), each import all three packages: core (money, split, the Zustand store and React hooks, on zod and zustand), i18n (UI copy in English and Greek, on i18next) and theme (palette tokens, class recipes and the generated theme.css, on tailwind-variants). Packages never import each other or an app, and apps never import each other.";

function overviewSvg(): string {
  const h = 480;
  const appW = cardWidth(apps.length, GAP.apps);
  const pkgW = cardWidth(packages.length, GAP.packages);
  const appX = apps.map((_, i) => LEFT + i * (appW + GAP.apps));
  const pkgX = packages.map((_, i) => LEFT + i * (pkgW + GAP.packages));
  const fork = (apps.length - 1) / 2;

  const arrows = apps.map((app, a) => {
    const x1 = appX[a]! + appW / 2;
    const y1 = APP_Y + CARD_H;
    const paths = pkgX.map((px) => {
      const x2 = px + pkgW / 2 + (a - fork) * 24;
      return `<path d="M${x1} ${y1} C${x1} 250, ${x2} 245, ${x2} ${PKG_Y - 4}" marker-end="url(#arrow-${app.name})"/>`;
    });
    return `<g stroke="${app.color}" stroke-opacity="0.85">${paths.join("")}</g>`;
  });

  const markers = apps.map(
    (app) =>
      `<marker id="arrow-${app.name}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" fill="${app.color}"/></marker>`,
  );

  const layerLabel = (title: string, path: string, y: number) =>
    `<text x="40" y="${y}" font-size="12" font-weight="700" letter-spacing="2" fill="${p.fgMuted}">${title}</text>` +
    `<text x="40" y="${y + 16}" font-size="12" fill="${p.fgMuted}">${path}</text>`;

  return [
    open(h, OVERVIEW_LABEL),
    `<defs>${markers.join("")}</defs>`,
    canvas(
      h,
      [
        `<circle cx="160" cy="90" r="150" fill="${orange}" opacity="0.35"/>`,
        `<circle cx="900" cy="200" r="130" fill="${blue}" opacity="0.35"/>`,
        `<circle cx="520" cy="520" r="160" fill="${magenta}" opacity="0.3"/>`,
      ].join(""),
      60,
    ),
    `<g font-family="${FONT}">`,
    layerLabel("APPS", "apps/*", APP_Y + 64),
    layerLabel("PACKAGES", "packages/*", PKG_Y + 64),
    `<line x1="40" y1="245" x2="${RIGHT}" y2="245" stroke="#FFFFFF" stroke-opacity="0.1" stroke-dasharray="4 6"/>`,
    `<g fill="none" stroke-width="2" stroke-linecap="round">${arrows.join("")}</g>`,
    ...apps.map((node, i) => card(node, appX[i]!, APP_Y, appW)),
    ...packages.map((node, i) => card(node, pkgX[i]!, PKG_Y, pkgW)),
    `<text x="${W / 2}" y="456" font-size="13" fill="${p.fgMuted}" text-anchor="middle">Arrows are imports. Packages never import each other or an app, and apps never import each other (pnpm lint:boundaries).</text>`,
    `</g>`,
    `</svg>`,
    "",
  ].join("\n");
}

const assets = { "banner.svg": bannerSvg(), "overview.svg": overviewSvg() };
const check = process.argv.includes("--check");
let stale = false;

for (const [file, svg] of Object.entries(assets)) {
  const url = new URL(`../docs/assets/${file}`, import.meta.url);
  if (!check) {
    writeFileSync(url, svg);
    console.log(`docs/assets/${file}`);
    continue;
  }
  let current = "";
  try {
    current = readFileSync(url, "utf8");
  } catch {}
  if (current !== svg) {
    console.error(`docs/assets/${file} is out of date: run pnpm docs:assets`);
    stale = true;
  }
}

if (stale) process.exit(1);
