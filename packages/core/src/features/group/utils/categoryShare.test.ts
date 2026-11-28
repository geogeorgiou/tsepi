import { describe, expect, it } from "vite-plus/test";
import { shareText, spokenShare } from "./categoryShare";

describe("shareText", () => {
  it("shows a whole percentage", () => {
    expect(shareText({ percent: 41, tiny: false })).toBe("41%");
  });

  it("shows <1% for a share that rounds to zero", () => {
    expect(shareText({ percent: 0, tiny: true })).toBe("<1%");
  });
});

describe("spokenShare", () => {
  it("reads a whole percentage", () => {
    expect(spokenShare({ percent: 41, tiny: false })).toBe("41 percent");
  });

  it("reads a tiny share as less than 1 percent", () => {
    expect(spokenShare({ percent: 0, tiny: true })).toBe("less than 1 percent");
  });
});
