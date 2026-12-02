import { describe, expect, it } from "vite-plus/test";
import { shareText } from "./categoryShare";

describe("shareText", () => {
  it("shows a whole percentage", () => {
    expect(shareText({ percent: 41, tiny: false })).toBe("41%");
  });

  it("shows <1% for a share that rounds to zero", () => {
    expect(shareText({ percent: 0, tiny: true })).toBe("<1%");
  });
});
