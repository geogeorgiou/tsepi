import { describe, expect, it } from "vite-plus/test";
import { markPalettes, markSvg } from "../src/brand.ts";

describe("markSvg", () => {
  it("paints the variant's background and glyph colours", () => {
    const svg = markSvg({ size: 512, variant: "dark" });
    expect(svg).toContain(`fill="${markPalettes.dark.bg}"`);
    expect(svg).toContain(`fill="${markPalettes.dark.pocket}"`);
  });

  it("knockout draws only the glyph colour on a transparent background, with details cut out by a mask", () => {
    const svg = markSvg({ size: 1024, knockout: { color: "#000000" } });
    expect(svg).toContain('mask="url(#m)"');
    expect(svg).toContain('<rect width="100" height="100" fill="#000000"');
    for (const c of Object.values(markPalettes.brand)) expect(svg).not.toContain(c);
  });

  it("keeps the stitching at every size unless turned off, as tab-size favicons do", () => {
    expect(markSvg({ size: 16 })).not.toContain('stroke-opacity="0"');
    expect(markSvg({ size: 16, stitch: false })).toContain('stroke-opacity="0"');
  });

  it("scales the glyph about the centre of the box", () => {
    expect(markSvg({ size: 512, scale: 0.66 })).toContain(
      "translate(50 50) scale(0.66) translate(-50 -49)",
    );
  });
});
