export type MarkVariant = "brand" | "dark" | "light" | "mono";

export interface MarkColors {
  bg: string;
  pocket: string;
  coin: string;
  detail: string;
}

export const markPalettes: Record<MarkVariant, MarkColors> = {
  brand: { bg: "#C2410C", pocket: "#FFFFFF", coin: "#FFFFFF", detail: "#C2410C" },
  dark: { bg: "#0B1222", pocket: "#FF8A4C", coin: "#FF8A4C", detail: "#0B1222" },
  light: { bg: "#FFFFFF", pocket: "#C2410C", coin: "#C2410C", detail: "#FFFFFF" },
  mono: { bg: "#E8EDF5", pocket: "#111A2E", coin: "#111A2E", detail: "#E8EDF5" },
};

export const markGeometry = {
  viewBox: "0 0 100 100",
  origin: { x: 50, y: 49 },
  coin: { cx: 50, cy: 27, r: 13 },
  coinRing: { cx: 50, cy: 27, r: 8.2 },
  pocket: "M22 36 H78 V68 Q78 72 74.4 73.7 L52.6 83.4 Q50 84.6 47.4 83.4 L25.6 73.7 Q22 72 22 68 Z",
  stitch:
    "M28.5 43 H71.5 V65.8 Q71.5 68.2 69.4 69.2 L51.4 77.2 Q50 77.8 48.6 77.2 L30.6 69.2 Q28.5 68.2 28.5 65.8 Z",
  haloWidth: 7,
  detailWidth: 2.4,
  stitchDash: "4.2 3.4",
} as const;

export interface MarkSvgOptions {
  size: number;
  variant?: MarkVariant;
  radius?: number;
  scale?: number;
  stitch?: boolean;
  knockout?: { color: string };
}

export function markSvg({
  size,
  variant = "brand",
  radius = 0,
  scale = 1,
  stitch = true,
  knockout,
}: MarkSvgOptions): string {
  const g = markGeometry;
  const p = markPalettes[variant];
  const transform = `translate(50 50) scale(${scale}) translate(-${g.origin.x} -${g.origin.y})`;
  const stitchOpacity = stitch ? 1 : 0;
  const open = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${g.viewBox}" width="${size}" height="${size}">`;

  if (knockout) {
    const cut = "#000";
    const keep = "#fff";
    return [
      open,
      `<mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">`,
      `<g transform="${transform}">`,
      `<circle cx="${g.coin.cx}" cy="${g.coin.cy}" r="${g.coin.r}" fill="${keep}"/>`,
      `<circle cx="${g.coinRing.cx}" cy="${g.coinRing.cy}" r="${g.coinRing.r}" fill="none" stroke="${cut}" stroke-width="${g.detailWidth}" stroke-opacity="${stitchOpacity}"/>`,
      `<path d="${g.pocket}" fill="${cut}" stroke="${cut}" stroke-width="${g.haloWidth}" stroke-linejoin="round"/>`,
      `<path d="${g.pocket}" fill="${keep}"/>`,
      `<path d="${g.stitch}" fill="none" stroke="${cut}" stroke-width="${g.detailWidth}" stroke-dasharray="${g.stitchDash}" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="${stitchOpacity}"/>`,
      `</g></mask>`,
      `<rect width="100" height="100" fill="${knockout.color}" mask="url(#m)"/>`,
      `</svg>`,
    ].join("");
  }

  return [
    open,
    `<rect width="100" height="100" rx="${radius}" fill="${p.bg}"/>`,
    `<g transform="${transform}">`,
    `<circle cx="${g.coin.cx}" cy="${g.coin.cy}" r="${g.coin.r}" fill="${p.coin}"/>`,
    `<circle cx="${g.coinRing.cx}" cy="${g.coinRing.cy}" r="${g.coinRing.r}" fill="none" stroke="${p.detail}" stroke-width="${g.detailWidth}" stroke-opacity="${stitchOpacity}"/>`,
    `<path d="${g.pocket}" fill="${p.bg}" stroke="${p.bg}" stroke-width="${g.haloWidth}" stroke-linejoin="round"/>`,
    `<path d="${g.pocket}" fill="${p.pocket}"/>`,
    `<path d="${g.stitch}" fill="none" stroke="${p.detail}" stroke-width="${g.detailWidth}" stroke-dasharray="${g.stitchDash}" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="${stitchOpacity}"/>`,
    `</g></svg>`,
  ].join("");
}
