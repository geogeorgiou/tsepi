import { describe, expect, it } from "vite-plus/test";
import { type AppState, initialState, reducer, summarizeGroup } from "../src/index";

/** Ana paid 90 for dinner split three ways: Ben and Cleo each owe her 30. */
function lisbon(): { s: AppState; ana: string; ben: string; cleo: string } {
  let s = reducer(initialState, {
    type: "createGroup",
    id: "g",
    name: "Lisbon",
    memberNames: ["Ana", "Ben", "Cleo"],
    me: "Ana",
  });
  s = reducer(s, { type: "setTrackCategories", groupId: "g", enabled: true });
  const [ana, ben, cleo] = s.groups[0]!.members.map((m) => m.id) as [string, string, string];
  s = reducer(s, {
    type: "addExpense",
    groupId: "g",
    expense: {
      description: "Dinner",
      amountCents: 9000,
      paidBy: ana,
      splitAmong: [ana, ben, cleo],
      category: "Food",
    },
  });
  return { s, ana, ben, cleo };
}
const balances = (s: AppState) =>
  Object.fromEntries(
    summarizeGroup(s.groups[0]!).members.map((m) => [m.member.name, m.balanceCents]),
  );

describe("mark as paid", () => {
  it("records a settlement that zeroes the pair's balances", () => {
    const { s: before, ana, ben } = lisbon();
    const s = reducer(before, {
      type: "recordSettlement",
      groupId: "g",
      from: ben,
      to: ana,
      amountCents: 3000,
    });
    expect(balances(s)).toEqual({ Ana: 3000, Ben: 0, Cleo: -3000 });
    const sum = summarizeGroup(s.groups[0]!);
    expect(sum.settlements).toEqual([
      { from: s.groups[0]!.members[2]!.id, to: ana, amountCents: 3000 },
    ]);
  });

  it("doesn't change total spent, categories, or what anyone paid or consumed", () => {
    const { s: before, ana, ben } = lisbon();
    const s = reducer(before, {
      type: "recordSettlement",
      groupId: "g",
      from: ben,
      to: ana,
      amountCents: 3000,
    });
    const was = summarizeGroup(before.groups[0]!);
    const now = summarizeGroup(s.groups[0]!);
    expect(now.totalCents).toBe(9000);
    expect(now.byCategory).toEqual([{ category: "Food", totalCents: 9000 }]);
    expect(now.members.map((m) => [m.paidCents, m.shareCents])).toEqual(
      was.members.map((m) => [m.paidCents, m.shareCents]),
    );
  });

  it("shows in the expense list as a settlement and can be deleted to restore balances", () => {
    const { s: before, ana, ben } = lisbon();
    let s = reducer(before, {
      type: "recordSettlement",
      groupId: "g",
      from: ben,
      to: ana,
      amountCents: 3000,
    });
    const entry = s.groups[0]!.expenses[0]!;
    expect(entry).toMatchObject({
      kind: "settlement",
      paidBy: ben,
      splitAmong: [ana],
      amountCents: 3000,
    });
    expect(entry.category).toBeUndefined();
    s = reducer(s, { type: "deleteExpense", groupId: "g", expenseId: entry.id });
    expect(balances(s)).toEqual(balances(before));
  });

  it("ignores nonsense transfers", () => {
    const { s: before, ana, ben } = lisbon();
    for (const bad of [
      { from: ben, to: ben, amountCents: 100 },
      { from: ben, to: ana, amountCents: 0 },
      { from: "stranger", to: ana, amountCents: 100 },
    ]) {
      const s = reducer(before, { type: "recordSettlement", groupId: "g", ...bad });
      expect(s.groups[0]!.expenses).toHaveLength(1);
    }
  });
});
