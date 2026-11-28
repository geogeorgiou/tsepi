import { describe, expect, it } from "vite-plus/test";
import { balanceWord } from "./balanceWord";

describe("balanceWord", () => {
  it("says settled at zero, for me and for others", () => {
    expect(balanceWord(0, true)).toBe("settled");
    expect(balanceWord(0, false)).toBe("settled");
  });

  it("says get back / gets back when the balance is positive", () => {
    expect(balanceWord(6240, true)).toBe("get back");
    expect(balanceWord(6240, false)).toBe("gets back");
  });

  it("says owe / owes when the balance is negative", () => {
    expect(balanceWord(-3850, true)).toBe("owe");
    expect(balanceWord(-3850, false)).toBe("owes");
  });

  it("treats sub-cent balances as settled, matching the money format", () => {
    expect(balanceWord(0.4, false)).toBe("settled");
    expect(balanceWord(-0.4, true)).toBe("settled");
  });
});
