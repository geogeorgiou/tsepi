import { describe, expect, it } from "vite-plus/test";
import { categoryInitials } from "./categoryInitials";

describe("categoryInitials", () => {
  it("takes the first and last letter of a one-word category", () => {
    expect(categoryInitials("Food")).toBe("FD");
    expect(categoryInitials("Gas")).toBe("GS");
  });

  it("takes the first two words' initials of a longer category", () => {
    expect(categoryInitials("Eating out")).toBe("EO");
    expect(categoryInitials("Train to the airport")).toBe("TT");
  });

  it("ignores surrounding and repeated whitespace between words", () => {
    expect(categoryInitials("  eating   out ")).toBe("EO");
  });

  it("uppercases lowercase input", () => {
    expect(categoryInitials("supermarket")).toBe("ST");
  });
});
