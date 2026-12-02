import { describe, expect, it } from "vite-plus/test";
import { initialState, reducer } from "#shared/utils/store";
import { deletionStats, groupDeletionSummary } from "./groupDeletionSummary";

const lisbon = () => {
  const s = reducer(initialState, {
    type: "createGroup",
    id: "lisbon",
    name: "Lisbon",
    memberNames: ["Ana", "Ben", "Cy"],
  });
  return s;
};

const ids = (s: ReturnType<typeof lisbon>) =>
  s.groups[0]!.members.map((m) => m.id) as [string, string, string];

describe("groupDeletionSummary", () => {
  it("counts nothing for an empty group", () => {
    expect(groupDeletionSummary(lisbon().groups[0]!)).toEqual({
      expenseCount: 0,
      settlementCount: 0,
      memberCount: 3,
      unsettledCents: 0,
    });
  });

  it("sums the open transfers when debts remain", () => {
    let s = lisbon();
    const [ana, ben, cy] = ids(s);
    s = reducer(s, {
      type: "addExpense",
      groupId: "lisbon",
      expense: {
        description: "Dinner",
        amountCents: 3000,
        paidBy: ana,
        splitAmong: [ana, ben, cy],
      },
    });
    s = reducer(s, {
      type: "recordSettlement",
      groupId: "lisbon",
      from: ben,
      to: ana,
      amountCents: 1000,
    });

    expect(groupDeletionSummary(s.groups[0]!)).toEqual({
      expenseCount: 1,
      settlementCount: 1,
      memberCount: 3,
      unsettledCents: 1000,
    });
  });

  it("reports zero unsettled once everyone is square", () => {
    let s = lisbon();
    const [ana, ben] = ids(s);
    s = reducer(s, {
      type: "addExpense",
      groupId: "lisbon",
      expense: { description: "Taxi", amountCents: 2000, paidBy: ana, splitAmong: [ana, ben] },
    });
    s = reducer(s, {
      type: "recordSettlement",
      groupId: "lisbon",
      from: ben,
      to: ana,
      amountCents: 1000,
    });

    expect(groupDeletionSummary(s.groups[0]!).unsettledCents).toBe(0);
  });
});

describe("deletionStats", () => {
  it("lists expenses, settlements and people", () => {
    expect(
      deletionStats({ expenseCount: 14, settlementCount: 2, memberCount: 4, unsettledCents: 0 }),
    ).toEqual([
      { kind: "expenses", count: 14 },
      { kind: "settlements", count: 2 },
      { kind: "people", count: 4 },
    ]);
  });

  it("leaves out settlements when there are none", () => {
    expect(
      deletionStats({ expenseCount: 1, settlementCount: 0, memberCount: 3, unsettledCents: 0 }),
    ).toEqual([
      { kind: "expenses", count: 1 },
      { kind: "people", count: 3 },
    ]);
  });
});
