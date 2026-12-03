import { describe, expect, it } from "vite-plus/test";
import type { AppState } from "../types";
import { summarizeGroup } from "./split";
import { deserialize, initialState, reducer } from "./store";

const create = (me?: number | string) =>
  reducer(initialState, {
    type: "createGroup",
    id: "g",
    name: "Lisbon",
    memberNames: ["Ana", " Ben ", "Cleo"],
    me,
  });
const memberId = (s: ReturnType<typeof create>, name: string) =>
  s.groups[0]!.members.find((m) => m.name === name)!.id;

describe("tracking categories", () => {
  it("is on for a new group", () => {
    expect(create().groups[0]!.trackCategories).toBe(true);
  });

  it("can be turned off", () => {
    const s = reducer(create(), { type: "setTrackCategories", groupId: "g", enabled: false });
    expect(s.groups[0]!.trackCategories).toBe(false);
  });
});

describe("who is me in a group", () => {
  it("is unset unless chosen on create", () => {
    expect(create().groups[0]!.meId).toBeUndefined();
  });

  it("can be chosen on create by position in the names list", () => {
    const s = create(1);
    expect(s.groups[0]!.meId).toBe(memberId(s, "Ben"));
  });

  it("can be chosen on create by name, ignoring case and spacing", () => {
    const s = create(" cleo");
    expect(s.groups[0]!.meId).toBe(memberId(s, "Cleo"));
  });

  it("ignores a 'me' that isn't one of the members", () => {
    expect(create("Dana").groups[0]!.meId).toBeUndefined();
    expect(create(7).groups[0]!.meId).toBeUndefined();
  });

  it("is changed by setMe, which only accepts members of the group", () => {
    let s = create(0);
    s = reducer(s, { type: "setMe", groupId: "g", memberId: memberId(s, "Cleo") });
    expect(s.groups[0]!.meId).toBe(memberId(s, "Cleo"));
    s = reducer(s, { type: "setMe", groupId: "g", memberId: "stranger" });
    expect(s.groups[0]!.meId).toBe(memberId(s, "Cleo"));
  });

  it("is cleared when that member is removed", () => {
    let s = create("Ben");
    s = reducer(s, { type: "removeMember", groupId: "g", memberId: memberId(s, "Ben") });
    expect(s.groups[0]!.meId).toBeUndefined();
  });

  it("survives removing someone else", () => {
    let s = create("Ben");
    const ben = memberId(s, "Ben");
    s = reducer(s, { type: "removeMember", groupId: "g", memberId: memberId(s, "Ana") });
    expect(s.groups[0]!.meId).toBe(ben);
  });

  it("is absent on data saved before it existed", () => {
    const old = JSON.stringify({
      version: 1,
      groups: [
        {
          id: "g",
          name: "Old",
          currency: "EUR",
          members: [{ id: "a", name: "Ana" }],
          expenses: [],
          trackCategories: false,
          categories: ["Food"],
          createdAt: 1,
        },
      ],
    });
    const s = reducer(initialState, { type: "hydrate", state: deserialize(old) });
    expect(s.groups[0]!.meId).toBeUndefined();
    expect(s.groups[0]!.members).toHaveLength(1);
  });
});

describe("deserialize", () => {
  it.each([
    ["nothing saved", null],
    ["not JSON", "{not json"],
    ["JSON null", "null"],
    ["an unknown version", JSON.stringify({ version: 3, groups: [] })],
    ["groups that aren't a list", JSON.stringify({ version: 1, groups: {} })],
  ])("falls back to the empty state for %s", (_, raw) => {
    expect(deserialize(raw)).toEqual(initialState);
  });
});

function anaPaid90ForDinnerSplitThreeWays(): {
  s: AppState;
  ana: string;
  ben: string;
  cleo: string;
} {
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

describe("adding an expense", () => {
  it("is ignored unless it splits among at least two distinct members", () => {
    const { s: before, ana, ben } = anaPaid90ForDinnerSplitThreeWays();
    for (const splitAmong of [[], [ana], [ana, ana], [ana, "stranger"]]) {
      const s = reducer(before, {
        type: "addExpense",
        groupId: "g",
        expense: { description: "Coffee", amountCents: 500, paidBy: ana, splitAmong },
      });
      expect(s.groups[0]!.expenses).toHaveLength(1);
    }
    const s = reducer(before, {
      type: "addExpense",
      groupId: "g",
      expense: { description: "Coffee", amountCents: 500, paidBy: ana, splitAmong: [ana, ben] },
    });
    expect(s.groups[0]!.expenses[0]).toMatchObject({
      description: "Coffee",
      splitAmong: [ana, ben],
    });
  });
});

describe("mark as paid", () => {
  it("records a settlement that zeroes the pair's balances", () => {
    const { s: before, ana, ben } = anaPaid90ForDinnerSplitThreeWays();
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
    const { s: before, ana, ben } = anaPaid90ForDinnerSplitThreeWays();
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
    expect(now.byCategory).toEqual([{ category: "food", totalCents: 9000 }]);
    expect(now.members.map((m) => [m.paidCents, m.shareCents])).toEqual(
      was.members.map((m) => [m.paidCents, m.shareCents]),
    );
  });

  it("shows in the expense list as a settlement and can be deleted to restore balances", () => {
    const { s: before, ana, ben } = anaPaid90ForDinnerSplitThreeWays();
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
    const { s: before, ana, ben } = anaPaid90ForDinnerSplitThreeWays();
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
