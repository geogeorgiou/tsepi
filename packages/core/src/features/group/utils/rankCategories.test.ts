import { describe, expect, it } from "vite-plus/test";
import { rankCategories } from "./rankCategories";

const summary = (totalCents: number, byCategory: [string, number][]) => ({
  totalCents,
  byCategory: byCategory.map(([category, cents]) => ({ category, totalCents: cents })),
});

describe("rankCategories", () => {
  it("keeps the input order with percentages and bars relative to the biggest", () => {
    expect(
      rankCategories(
        summary(10000, [
          ["Food", 5000],
          ["Gas", 3000],
          ["Misc", 2000],
        ]),
      ),
    ).toEqual([
      { category: "Food", totalCents: 5000, percent: 50, barRatio: 1, tiny: false },
      { category: "Gas", totalCents: 3000, percent: 30, barRatio: 0.6, tiny: false },
      { category: "Misc", totalCents: 2000, percent: 20, barRatio: 0.4, tiny: false },
    ]);
  });

  it("rounds percentages without forcing them to sum to 100", () => {
    const ranked = rankCategories(
      summary(300, [
        ["Food", 100],
        ["Gas", 100],
        ["Misc", 100],
      ]),
    );
    expect(ranked.map((r) => r.percent)).toEqual([33, 33, 33]);
  });

  it("flags a share that rounds to 0% but isn't zero", () => {
    const [, small] = rankCategories(
      summary(100000, [
        ["Food", 99600],
        ["Gas", 400],
      ]),
    );
    expect(small).toMatchObject({ percent: 0, tiny: true });
  });

  it("gives an empty list for no categories", () => {
    expect(rankCategories(summary(0, []))).toEqual([]);
  });

  it("drops categories that total zero", () => {
    expect(
      rankCategories(
        summary(5000, [
          ["Food", 5000],
          ["Gas", 0],
        ]),
      ).map((r) => r.category),
    ).toEqual(["Food"]);
  });

  it("gives an empty list when everything totals zero", () => {
    expect(rankCategories(summary(0, [["Food", 0]]))).toEqual([]);
  });
});
