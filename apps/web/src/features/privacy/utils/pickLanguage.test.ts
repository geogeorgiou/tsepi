import { describe, expect, it } from "vite-plus/test";
import { pickLanguage } from "./pickLanguage";

describe("pickLanguage", () => {
  it("uses ?lang= when Tsepi speaks it", () => {
    expect(pickLanguage("el", ["en-US"])).toBe("el");
  });

  it("ignores an unknown ?lang= and falls back to the browser", () => {
    expect(pickLanguage("fr", ["el-GR", "en"])).toBe("el");
  });

  it("takes the first browser language Tsepi speaks", () => {
    expect(pickLanguage(null, ["de-DE", "EL", "en"])).toBe("el");
  });

  it("falls back to English", () => {
    expect(pickLanguage(null, ["de-DE"])).toBe("en");
    expect(pickLanguage(null, [])).toBe("en");
  });
});
