import { describe, expect, it } from "vite-plus/test";
import { categoryEmoji } from "./categoryEmoji";

describe("categoryEmoji", () => {
  it("maps the default categories", () => {
    expect(categoryEmoji("Food")).toBe("🍽️");
    expect(categoryEmoji("Supermarket")).toBe("🛒");
    expect(categoryEmoji("Gas")).toBe("⛽");
  });

  it("ignores case and surrounding whitespace", () => {
    expect(categoryEmoji("GAS")).toBe("⛽");
    expect(categoryEmoji(" food ")).toBe("🍽️");
  });

  it("gives a tag to a custom category", () => {
    expect(categoryEmoji("Transport")).toBe("🏷️");
    expect(categoryEmoji("Misc")).toBe("🏷️");
  });

  it("gives a receipt to an expense without a category", () => {
    expect(categoryEmoji(undefined)).toBe("🧾");
    expect(categoryEmoji("")).toBe("🧾");
  });
});
