import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import type { AppState } from "#shared/types";
import { type Action, initialState, reducer } from "#shared/utils/store";
import { overviewStatusLabel, summarizeOverview } from "./summarizeOverview";

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(1_000_000);
});
afterEach(() => vi.useRealTimers());

function reduceOneSecondApart(actions: ((s: AppState) => Action)[]): AppState {
  return actions.reduce((s, a) => {
    vi.advanceTimersByTime(1000);
    return reducer(s, a(s));
  }, initialState);
}
const id = (s: AppState, groupId: string, name: string) =>
  s.groups.find((g) => g.id === groupId)!.members.find((m) => m.name === name)!.id;

const group =
  (groupId: string, name: string, memberNames: string[], me?: string, currency?: string) =>
  (): Action => ({ type: "createGroup", id: groupId, name, memberNames, me, currency });
const expense =
  (groupId: string, description: string, euros: number, paidBy: string, among: string[]) =>
  (s: AppState): Action => ({
    type: "addExpense",
    groupId,
    expense: {
      description,
      amountCents: euros * 100,
      paidBy: id(s, groupId, paidBy),
      splitAmong: among.map((n) => id(s, groupId, n)),
    },
  });
const settle =
  (groupId: string, from: string, to: string, euros: number) =>
  (s: AppState): Action => ({
    type: "recordSettlement",
    groupId,
    from: id(s, groupId, from),
    to: id(s, groupId, to),
    amountCents: euros * 100,
  });

function meUp60InLisbonDown20InFlatUp10InUsdSkiAndOldWithoutMe(): AppState {
  return reduceOneSecondApart([
    group("lisbon", "Lisbon trip", ["Me", "Ben", "Cleo"], "Me"),
    expense("lisbon", "Dinner", 90, "Me", ["Me", "Ben", "Cleo"]),
    group("flat", "Flat", ["Me", "Dana"], "Me"),
    expense("flat", "Internet", 40, "Dana", ["Me", "Dana"]),
    group("ski", "Ski weekend", ["Me", "Eli"], "Me", "USD"),
    expense("ski", "Fuel", 20, "Me", ["Me", "Eli"]),
    group("old", "Old trip", ["Ana", "Ben"]),
    expense("old", "Taxi", 50, "Ana", ["Ana", "Ben"]),
  ]);
}

describe("overview net", () => {
  it("adds my balances across EUR groups where I'm set, and counts them", () => {
    const o = summarizeOverview(meUp60InLisbonDown20InFlatUp10InUsdSkiAndOldWithoutMe());
    expect(o.net).toEqual({ cents: 6000 - 2000, groupCount: 2, status: "owed" });
  });

  it("says I owe overall when the net is negative", () => {
    const s = reduceOneSecondApart([
      group("flat", "Flat", ["Me", "Dana"], "Me"),
      expense("flat", "Internet", 40, "Dana", ["Me", "Dana"]),
    ]);
    expect(summarizeOverview(s).net).toEqual({ cents: -2000, groupCount: 1, status: "owes" });
  });

  it("is all settled at zero, and with no groups where I'm set", () => {
    const settled = reduceOneSecondApart([
      group("flat", "Flat", ["Me", "Dana"], "Me"),
      expense("flat", "Internet", 40, "Dana", ["Me", "Dana"]),
      settle("flat", "Me", "Dana", 20),
    ]);
    expect(summarizeOverview(settled).net).toEqual({ cents: 0, groupCount: 1, status: "settled" });

    const nobody = reduceOneSecondApart([
      group("old", "Old", ["Ana", "Ben"]),
      expense("old", "X", 10, "Ana", ["Ben"]),
    ]);
    expect(summarizeOverview(nobody).net).toEqual({ cents: 0, groupCount: 0, status: "settled" });
  });
});

describe("overview status label", () => {
  it("names each net status the way both home screens show it", () => {
    expect(
      overviewStatusLabel(
        summarizeOverview(meUp60InLisbonDown20InFlatUp10InUsdSkiAndOldWithoutMe()).net.status,
      ),
    ).toBe("You're owed overall");
    const owes = reduceOneSecondApart([
      group("flat", "Flat", ["Me", "Dana"], "Me"),
      expense("flat", "Internet", 40, "Dana", ["Me", "Dana"]),
    ]);
    expect(overviewStatusLabel(summarizeOverview(owes).net.status)).toBe("You owe overall");
    expect(overviewStatusLabel(summarizeOverview(initialState).net.status)).toBe("All settled");
  });
});

describe("overview groups", () => {
  it("lists every group with my balance in its own currency, or null without me", () => {
    const byId = Object.fromEntries(
      summarizeOverview(meUp60InLisbonDown20InFlatUp10InUsdSkiAndOldWithoutMe()).groups.map((g) => [
        g.id,
        g,
      ]),
    );
    expect(byId.lisbon).toMatchObject({
      name: "Lisbon trip",
      currency: "EUR",
      memberCount: 3,
      totalCents: 9000,
      initials: "LT",
      myBalanceCents: 6000,
    });
    expect(byId.ski).toMatchObject({ currency: "USD", myBalanceCents: 1000 });
    expect(byId.flat).toMatchObject({ initials: "FL", myBalanceCents: -2000 });
    expect(byId.old!.myBalanceCents).toBeNull();
  });

  it("keeps a group's swatch when other groups are added", () => {
    const before = summarizeOverview(
      meUp60InLisbonDown20InFlatUp10InUsdSkiAndOldWithoutMe(),
    ).groups.find((g) => g.id === "lisbon")!;
    const s = reducer(meUp60InLisbonDown20InFlatUp10InUsdSkiAndOldWithoutMe(), {
      type: "createGroup",
      id: "new",
      name: "New",
      memberNames: ["Me"],
    });
    const after = summarizeOverview(s).groups.find((g) => g.id === "lisbon")!;
    expect(after.swatchIndex).toBe(before.swatchIndex);
  });
});

describe("overview group categories", () => {
  const categorized =
    (groupId: string, description: string, euros: number, category: string) =>
    (s: AppState): Action => ({
      type: "addExpense",
      groupId,
      expense: {
        description,
        amountCents: euros * 100,
        paidBy: id(s, groupId, "Me"),
        splitAmong: [id(s, groupId, "Me"), id(s, groupId, "Ben")],
        category,
      },
    });

  it("breaks a tracked group's spending down by category, biggest first, coloured by position", () => {
    const s = reduceOneSecondApart([
      group("trip", "Trip", ["Me", "Ben"], "Me"),
      (): Action => ({ type: "setTrackCategories", groupId: "trip", enabled: true }),
      categorized("trip", "Fuel", 30, "Gas"),
      categorized("trip", "Dinner", 50, "Food"),
      categorized("trip", "Lunch", 20, "Food"),
      settle("trip", "Ben", "Me", 10),
    ]);
    const trip = summarizeOverview(s).groups[0]!;
    expect(trip.categories).toEqual([
      { category: "Food", totalCents: 7000, swatchIndex: 0 },
      { category: "Gas", totalCents: 3000, swatchIndex: 2 },
    ]);
  });

  it("has no breakdown when the group doesn't track categories", () => {
    expect(
      summarizeOverview(meUp60InLisbonDown20InFlatUp10InUsdSkiAndOldWithoutMe()).groups.every(
        (g) => g.categories.length === 0,
      ),
    ).toBe(true);
  });
});

describe("overview activity", () => {
  it("shows the latest expenses and settlements across groups, newest first, up to the limit", () => {
    const w = meUp60InLisbonDown20InFlatUp10InUsdSkiAndOldWithoutMe();
    vi.advanceTimersByTime(1000);
    const s = reducer(w, settle("lisbon", "Ben", "Me", 30)(w));
    const activity = summarizeOverview(s, { activityLimit: 3 }).activity;
    expect(activity.map((a) => [a.groupName, a.kind, a.description])).toEqual([
      ["Lisbon trip", "settlement", "Settlement"],
      ["Old trip", "expense", "Taxi"],
      ["Ski weekend", "expense", "Fuel"],
    ]);
    expect(activity[0]).toMatchObject({
      groupId: "lisbon",
      currency: "EUR",
      amountCents: 3000,
      paidByName: "Ben",
      paidByMe: false,
      toName: "Me",
      toMe: true,
    });
    expect(activity[2]).toMatchObject({ currency: "USD", paidByName: "Me", paidByMe: true });
  });

  it("signs a settlement from my side: + when I received it, − when I paid it", () => {
    const s = reduceOneSecondApart([
      group("trip", "Trip", ["Me", "Ben", "Cleo"], "Me"),
      expense("trip", "Dinner", 90, "Me", ["Me", "Ben", "Cleo"]),
      expense("trip", "Taxi", 30, "Ben", ["Me", "Ben", "Cleo"]),
      settle("trip", "Ben", "Me", 20),
      settle("trip", "Me", "Cleo", 5),
      settle("trip", "Cleo", "Ben", 10),
    ]);
    const signed = summarizeOverview(s, { activityLimit: 10 }).activity.map((a) => [
      a.kind === "settlement" ? `${a.paidByName}→${a.toName}` : a.description,
      a.mySignedCents,
    ]);
    expect(signed).toEqual([
      ["Cleo→Ben", null],
      ["Me→Cleo", -500],
      ["Ben→Me", 2000],
      ["Taxi", null],
      ["Dinner", null],
    ]);
  });

  it("leaves settlements unsigned in groups without me", () => {
    const s = reduceOneSecondApart([
      group("old", "Old", ["Ana", "Ben"]),
      expense("old", "Taxi", 50, "Ana", ["Ana", "Ben"]),
      settle("old", "Ben", "Ana", 25),
    ]);
    expect(summarizeOverview(s).activity[0]!.mySignedCents).toBeNull();
  });

  it("honours a bigger limit", () => {
    expect(
      summarizeOverview(meUp60InLisbonDown20InFlatUp10InUsdSkiAndOldWithoutMe(), {
        activityLimit: 10,
      }).activity,
    ).toHaveLength(4);
  });
});

describe("overview to settle", () => {
  it("lists every transfer involving me, phrased from my side", () => {
    const o = summarizeOverview(meUp60InLisbonDown20InFlatUp10InUsdSkiAndOldWithoutMe());
    expect(
      o.toSettle.map((t) => [t.groupName, t.direction, t.counterpartyName, t.amountCents]),
    ).toEqual(
      expect.arrayContaining([
        ["Lisbon trip", "pays-you", "Ben", 3000],
        ["Lisbon trip", "pays-you", "Cleo", 3000],
        ["Flat", "you-pay", "Dana", 2000],
        ["Ski weekend", "pays-you", "Eli", 1000],
      ]),
    );
    expect(o.toSettle).toHaveLength(4);
    expect(o.toSettle.find((t) => t.groupId === "ski")!.currency).toBe("USD");
  });

  it("carries who pays whom, so marking it as paid clears it", () => {
    const w = meUp60InLisbonDown20InFlatUp10InUsdSkiAndOldWithoutMe();
    const flat = summarizeOverview(w).toSettle.find((t) => t.groupId === "flat")!;
    expect(flat).toMatchObject({ fromId: id(w, "flat", "Me"), toId: id(w, "flat", "Dana") });

    const paid = reducer(w, {
      type: "recordSettlement",
      groupId: flat.groupId,
      from: flat.fromId,
      to: flat.toId,
      amountCents: flat.amountCents,
    });
    const o = summarizeOverview(paid);
    expect(o.toSettle.some((t) => t.groupId === "flat")).toBe(false);
    expect(o.net.cents).toBe(6000);
  });

  it("leaves out groups without me and transfers between other people", () => {
    const s = reduceOneSecondApart([
      group("trip", "Trip", ["Me", "Ben", "Cleo"], "Me"),
      expense("trip", "Taxi", 20, "Ben", ["Cleo"]),
      group("old", "Old", ["Ana", "Ben"]),
      expense("old", "Taxi", 50, "Ana", ["Ana", "Ben"]),
    ]);
    expect(summarizeOverview(s).toSettle).toEqual([]);
  });
});
