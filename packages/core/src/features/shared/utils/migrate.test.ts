import { describe, expect, it } from "vite-plus/test";
import { migrateAppState } from "./migrate";

const v1Group = {
  id: "g",
  name: "Lisbon",
  currency: "EUR",
  members: [
    { id: "a", name: "Ana" },
    { id: "b", name: "Ben" },
  ],
  trackCategories: true,
  categories: ["Food", "Supermarket", "Gas", "Ski pass", "FOOD"],
  createdAt: 1,
  expenses: [
    {
      id: "e1",
      description: "Expense",
      amountCents: 1000,
      paidBy: "a",
      splitAmong: ["a", "b"],
      category: "Food",
      createdAt: 2,
    },
    {
      id: "e2",
      description: "Dinner",
      amountCents: 2000,
      paidBy: "b",
      splitAmong: ["a", "b"],
      category: "Ski pass",
      createdAt: 3,
    },
    {
      id: "e3",
      description: "Settlement",
      amountCents: 500,
      paidBy: "b",
      splitAmong: ["a"],
      createdAt: 4,
      kind: "settlement",
    },
    {
      id: "e4",
      description: "Lunch",
      amountCents: 800,
      paidBy: "a",
      splitAmong: ["a", "b"],
      category: "Other",
      createdAt: 5,
    },
  ],
};

describe("migrateAppState from version 1", () => {
  const migrated = migrateAppState({ version: 1, groups: [v1Group] })!;
  const group = migrated.groups[0]!;

  it("moves to version 2 with no language picked", () => {
    expect(migrated.version).toBe(2);
    expect(migrated.language).toBeNull();
  });

  it("turns built-in category names into ids and keeps custom ones as typed", () => {
    expect(group.categories).toEqual(["food", "supermarket", "gas", "Ski pass"]);
    expect(group.expenses.map((e) => e.category)).toEqual(["food", "Ski pass", undefined, "other"]);
  });

  it("clears the English fallback descriptions and keeps typed ones", () => {
    expect(group.expenses.map((e) => e.description)).toEqual(["", "Dinner", "", "Lunch"]);
  });

  it("keeps an expense that has no category without one", () => {
    expect(group.expenses[2]).not.toHaveProperty("category");
  });
});

describe("migrateAppState", () => {
  it("keeps version 2 data and its language", () => {
    const state = { version: 2, groups: [], language: "el" };
    expect(migrateAppState(state)).toEqual(state);
  });

  it("treats a missing or non-string language as not picked", () => {
    expect(migrateAppState({ version: 2, groups: [] })?.language).toBeNull();
    expect(migrateAppState({ version: 2, groups: [], language: 5 })?.language).toBeNull();
  });

  it.each([null, 42, "x", { version: 1 }, { version: 3, groups: [] }, { groups: [] }])(
    "rejects %j",
    (value) => {
      expect(migrateAppState(value)).toBeNull();
    },
  );
});
