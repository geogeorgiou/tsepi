import { describe, expect, it } from "vite-plus/test";
import type { Group } from "../types";
import { categorySwatchIndex, simplifyDebts, splitEqually, summarizeGroup } from "./split";
import { initialState, reducer } from "./store";

describe("splitEqually", () => {
  it("splits evenly", () => {
    expect([...splitEqually(900, ["a", "b", "c"]).values()]).toEqual([300, 300, 300]);
  });
  it("hands leftover cents to the first members so shares sum to the total", () => {
    const shares = [...splitEqually(1000, ["a", "b", "c"]).values()];
    expect(shares).toEqual([334, 333, 333]);
    expect(shares.reduce((a, b) => a + b, 0)).toBe(1000);
  });
  it("returns nothing for an empty split", () => {
    expect(splitEqually(1000, []).size).toBe(0);
  });
});

describe("simplifyDebts", () => {
  it("settles in the minimal number of payments for a simple case", () => {
    const s = simplifyDebts([
      { id: "a", balanceCents: 2000 },
      { id: "b", balanceCents: -1000 },
      { id: "c", balanceCents: -1000 },
    ]);
    expect(s).toEqual([
      { from: "b", to: "a", amountCents: 1000 },
      { from: "c", to: "a", amountCents: 1000 },
    ]);
  });
  it("produces nothing when everyone is square", () => {
    expect(simplifyDebts([{ id: "a", balanceCents: 0 }])).toEqual([]);
  });
});

describe("reducer + summary", () => {
  function setup(): Group {
    let s = reducer(initialState, {
      type: "createGroup",
      id: "g1",
      name: "  Lisbon   trip ",
      memberNames: ["Ana", "Ben", "ana", "Cleo", " "],
    });
    s = reducer(s, { type: "setTrackCategories", groupId: "g1", enabled: true });
    const [ana, ben, cleo] = s.groups[0]!.members.map((m) => m.id) as [string, string, string];
    s = reducer(s, {
      type: "addExpense",
      groupId: "g1",
      expense: {
        description: "Dinner",
        amountCents: 9000,
        paidBy: ana,
        splitAmong: [ana, ben, cleo],
        category: "Food",
      },
    });
    s = reducer(s, {
      type: "addExpense",
      groupId: "g1",
      expense: {
        description: "Taxi",
        amountCents: 3000,
        paidBy: ben,
        splitAmong: [ben, cleo],
        category: "Transport",
      },
    });
    return s.groups[0]!;
  }

  it("normalizes names and de-duplicates members", () => {
    const g = setup();
    expect(g.name).toBe("Lisbon trip");
    expect(g.members.map((m) => m.name)).toEqual(["Ana", "Ben", "Cleo"]);
  });

  it("remembers custom categories", () => {
    expect(setup().categories).toEqual(["food", "supermarket", "gas", "Transport"]);
  });

  it("saves a built-in category typed in any casing as its id", () => {
    const g = setup();
    expect(g.expenses.map((e) => e.category)).toEqual(["Transport", "food"]);
  });

  it("doesn't add other or misc to the group's list", () => {
    let s = reducer(initialState, {
      type: "hydrate",
      state: { ...initialState, groups: [setup()] },
    });
    const [a, b] = s.groups[0]!.members.map((m) => m.id) as [string, string];
    for (const category of ["Other", "MISC"]) {
      s = reducer(s, {
        type: "addExpense",
        groupId: "g1",
        expense: { description: "x", amountCents: 100, paidBy: a, splitAmong: [a, b], category },
      });
    }
    expect(s.groups[0]!.categories).toEqual(["food", "supermarket", "gas", "Transport"]);
    expect(s.groups[0]!.expenses.slice(0, 2).map((e) => e.category)).toEqual(["misc", "other"]);
  });

  it("adds new default categories to groups saved before they existed", () => {
    const old = { ...setup(), categories: ["food", "supermarket", "gas station", "Transport"] };
    const legacy = { ...setup(), id: "legacy", categories: ["food", "supermarket", "Transport"] };
    const custom = { ...setup(), id: "custom", categories: ["food", "GAS", "supermarket"] };
    const s = reducer(initialState, {
      type: "hydrate",
      state: { ...initialState, groups: [old, legacy, custom] },
    });
    expect(s.groups[0]!.categories).toEqual([
      "food",
      "supermarket",
      "gas station",
      "Transport",
      "gas",
    ]);
    expect(s.groups[1]!.categories).toEqual(["food", "supermarket", "Transport", "gas"]);
    const gasUnderAnotherCasing = s.groups[2]!;
    expect(gasUnderAnotherCasing.categories).toEqual(["food", "GAS", "supermarket"]);
  });

  it("computes totals, per-person balances and settlements", () => {
    const g = setup();
    const sum = summarizeGroup(g);
    expect(sum.totalCents).toBe(12000);
    const byName = Object.fromEntries(sum.members.map((m) => [m.member.name, m]));
    expect(byName.Ana).toMatchObject({ paidCents: 9000, shareCents: 3000, balanceCents: 6000 });
    expect(byName.Ben).toMatchObject({ paidCents: 3000, shareCents: 4500, balanceCents: -1500 });
    expect(byName.Cleo).toMatchObject({ paidCents: 0, shareCents: 4500, balanceCents: -4500 });
    expect(sum.members.reduce((a, m) => a + m.balanceCents, 0)).toBe(0);
    expect(sum.byCategory).toEqual([
      { category: "food", totalCents: 9000 },
      { category: "Transport", totalCents: 3000 },
    ]);
    expect(sum.settlements).toHaveLength(2);
  });

  it("refuses to remove a member who has expenses", () => {
    const g = setup();
    const s = reducer(
      { ...initialState, groups: [g] },
      { type: "removeMember", groupId: "g1", memberId: g.members[0]!.id },
    );
    expect(s.groups[0]!.members).toHaveLength(3);
  });

  it("drops categories when tracking is off", () => {
    let s = reducer(initialState, {
      type: "createGroup",
      id: "g",
      name: "Flat",
      memberNames: ["A", "B"],
    });
    s = reducer(s, { type: "setTrackCategories", groupId: "g", enabled: false });
    const [a, b] = s.groups[0]!.members.map((m) => m.id) as [string, string];
    s = reducer(s, {
      type: "addExpense",
      groupId: "g",
      expense: {
        description: "",
        amountCents: 100,
        paidBy: a,
        splitAmong: [a, b],
        category: "Food",
      },
    });
    expect(s.groups[0]!.expenses[0]).toMatchObject({ category: undefined, description: "" });
  });
});

describe("categorySwatchIndex", () => {
  const flat = () =>
    reducer(initialState, { type: "createGroup", id: "g", name: "Flat", memberNames: ["A"] })
      .groups[0]!;

  it("is the category's position in the group's list, whatever the spending order", () => {
    expect(categorySwatchIndex(flat(), "food")).toBe(0);
    expect(categorySwatchIndex(flat(), "gas")).toBe(2);
  });

  it("puts a category missing from the list right after it", () => {
    expect(categorySwatchIndex(flat(), "misc")).toBe(3);
  });
});
