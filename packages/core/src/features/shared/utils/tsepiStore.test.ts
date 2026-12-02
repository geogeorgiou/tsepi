import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import type { AppState } from "../types";
import {
  type TsepiActions,
  type StorageAdapter,
  STORAGE_VERSION,
  createTsepiStore,
} from "./tsepiStore";
import { type Action, createId, initialState, reducer } from "./store";

function memory(initial: string | null = null, { async = false } = {}) {
  let stored = initial;
  const adapter: StorageAdapter = {
    load: () => (async ? Promise.resolve(stored) : stored),
    save: (value) => {
      stored = value;
    },
  };
  return { adapter, raw: () => stored, saved: () => JSON.parse(stored ?? "null") as unknown };
}

const appState = (store: ReturnType<typeof createTsepiStore>): AppState => {
  const { version, groups, language } = store.getState();
  return { version, groups, language };
};

const asV1 = ({ groups }: AppState) => ({ version: 1, groups });

const twoGroups = (): AppState => {
  let s = reducer(initialState, {
    type: "createGroup",
    id: "lisbon",
    name: "Lisbon",
    memberNames: ["Ana", "Ben"],
  });
  s = reducer(s, { type: "createGroup", id: "flat", name: "Flat", memberNames: ["Cy", "Di"] });
  return s;
};

describe("createTsepiStore actions", () => {
  let n = 0;
  const resetIds = () => {
    n = 0;
  };

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(1_700_000_000_000);
    vi.spyOn(Math, "random").mockImplementation(() => ++n / 1000);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("give the same state as the reducer for every action", () => {
    const store = createTsepiStore(memory().adapter);
    const a = store.getState().actions;
    let expected = initialState;

    const step = (call: (a: TsepiActions) => unknown, action: () => Action) => {
      resetIds();
      call(a);
      resetIds();
      expected = reducer(expected, action());
      expect(appState(store)).toEqual(expected);
    };

    step(
      (x) => x.createGroup("Lisbon", ["Ana", "Ben", "Cy"], "GBP", "Ben"),
      () => ({
        type: "createGroup",
        id: createId(),
        name: "Lisbon",
        memberNames: ["Ana", "Ben", "Cy"],
        currency: "GBP",
        me: "Ben",
      }),
    );
    const g = expected.groups[0]!;
    const [ana, ben, cy] = g.members.map((m) => m.id) as [string, string, string];

    step(
      (x) => x.setMe(g.id, ana),
      () => ({ type: "setMe", groupId: g.id, memberId: ana }),
    );
    step(
      (x) => x.renameGroup(g.id, "Porto"),
      () => ({ type: "renameGroup", groupId: g.id, name: "Porto" }),
    );
    step(
      (x) => x.addMember(g.id, "Dee"),
      () => ({ type: "addMember", groupId: g.id, name: "Dee" }),
    );
    step(
      (x) => x.removeMember(g.id, cy),
      () => ({ type: "removeMember", groupId: g.id, memberId: cy }),
    );
    step(
      (x) => x.setTrackCategories(g.id, true),
      () => ({ type: "setTrackCategories", groupId: g.id, enabled: true }),
    );
    const expense = {
      description: "Dinner",
      amountCents: 3000,
      paidBy: ana,
      splitAmong: [ana, ben],
      category: "Food",
    };
    step(
      (x) => x.addExpense(g.id, expense),
      () => ({ type: "addExpense", groupId: g.id, expense }),
    );
    step(
      (x) => x.recordSettlement(g.id, { from: ben, to: ana, amountCents: 1500 }),
      () => ({ type: "recordSettlement", groupId: g.id, from: ben, to: ana, amountCents: 1500 }),
    );
    const expenseId = expected.groups[0]!.expenses[1]!.id;
    step(
      (x) => x.deleteExpense(g.id, expenseId),
      () => ({ type: "deleteExpense", groupId: g.id, expenseId }),
    );
    step(
      (x) => x.deleteGroup(g.id),
      () => ({ type: "deleteGroup", groupId: g.id }),
    );
    step(
      (x) => x.setLanguage("el"),
      () => ({ type: "setLanguage", language: "el" }),
    );
  });

  it("createGroup returns the id it made", () => {
    const store = createTsepiStore(memory().adapter);
    const id = store.getState().actions.createGroup("Lisbon", ["Ana", "Ben"]);
    expect(store.getState().groups[0]!.id).toBe(id);
  });

  it("recordSettlement squares the group only when it empties the settle-up list, whoever pays", () => {
    const store = createTsepiStore(memory().adapter);
    const a = store.getState().actions;
    const id = a.createGroup("Lisbon", ["Ana", "Ben", "Cy"]);
    const [ana, ben, cy] = store.getState().groups[0]!.members.map((m) => m.id) as [
      string,
      string,
      string,
    ];
    a.addExpense(id, {
      description: "Dinner",
      amountCents: 3000,
      paidBy: ana,
      splitAmong: [ana, ben, cy],
    });

    expect(a.recordSettlement(id, { from: ben, to: ana, amountCents: 1000 })).toBe(false);
    expect(store.getState().allSquare).toBeNull();

    expect(a.recordSettlement(id, { from: cy, to: ana, amountCents: 1000 })).toBe(true);
    expect(store.getState().allSquare).toEqual({ groupId: id, groupName: "Lisbon", count: 1 });
  });

  it("recordSettlement reports false for a settlement the reducer rejects", () => {
    const store = createTsepiStore(memory().adapter);
    const a = store.getState().actions;
    const id = a.createGroup("Flat", ["Ana", "Ben"]);
    const [ana] = store.getState().groups[0]!.members.map((m) => m.id) as [string];

    expect(a.recordSettlement(id, { from: ana, to: ana, amountCents: 1000 })).toBe(false);
    expect(store.getState().allSquare).toBeNull();
  });

  it("counts each all-square moment so the same group can celebrate again", () => {
    const store = createTsepiStore(memory().adapter);
    const a = store.getState().actions;
    const id = a.createGroup("Flat", ["Ana", "Ben"]);
    const [ana, ben] = store.getState().groups[0]!.members.map((m) => m.id) as [string, string];
    const dinner = {
      description: "Dinner",
      amountCents: 2000,
      paidBy: ana,
      splitAmong: [ana, ben],
    };

    a.addExpense(id, dinner);
    a.recordSettlement(id, { from: ben, to: ana, amountCents: 1000 });
    a.addExpense(id, dinner);
    a.recordSettlement(id, { from: ben, to: ana, amountCents: 1000 });

    expect(store.getState().allSquare?.count).toBe(2);
  });

  it("never saves the all-square moment", () => {
    const mem = memory();
    const store = createTsepiStore(mem.adapter);
    const a = store.getState().actions;
    const id = a.createGroup("Flat", ["Ana", "Ben"]);
    const [ana, ben] = store.getState().groups[0]!.members.map((m) => m.id) as [string, string];
    a.addExpense(id, {
      description: "Dinner",
      amountCents: 2000,
      paidBy: ana,
      splitAmong: [ana, ben],
    });
    a.recordSettlement(id, { from: ben, to: ana, amountCents: 1000 });

    expect(store.getState().allSquare).not.toBeNull();
    expect(mem.raw()).not.toContain("allSquare");
  });

  it("deleteGroup removes the group everywhere and leaves a one-off notice", () => {
    const mem = memory();
    const store = createTsepiStore(mem.adapter);
    const a = store.getState().actions;
    const id = a.createGroup("Flat", ["Ana", "Ben"], "EUR", 0);
    const keep = a.createGroup("Lisbon", ["Cy", "Di"], "EUR", 0);
    const [ana, ben] = store
      .getState()
      .groups.find((g) => g.id === id)!
      .members.map((m) => m.id) as [string, string];
    a.addExpense(id, {
      description: "Dinner",
      amountCents: 2000,
      paidBy: ana,
      splitAmong: [ana, ben],
    });
    a.recordSettlement(id, { from: ben, to: ana, amountCents: 1000 });
    expect(store.getState().allSquare?.groupId).toBe(id);

    a.deleteGroup(id);

    const state = store.getState();
    expect(state.groups.map((g) => g.id)).toEqual([keep]);
    expect(state.allSquare).toBeNull();
    expect(state.deletedGroup).toEqual({ groupName: "Flat", count: 1 });
    expect(mem.raw()).not.toContain("deletedGroup");
  });

  it("deleteGroup keeps another group's all-square moment and ignores unknown ids", () => {
    const store = createTsepiStore(memory().adapter);
    const a = store.getState().actions;
    const id = a.createGroup("Flat", ["Ana", "Ben"]);
    const other = a.createGroup("Lisbon", ["Cy", "Di"]);
    const [ana, ben] = store
      .getState()
      .groups.find((g) => g.id === id)!
      .members.map((m) => m.id) as [string, string];
    a.addExpense(id, {
      description: "Dinner",
      amountCents: 2000,
      paidBy: ana,
      splitAmong: [ana, ben],
    });
    a.recordSettlement(id, { from: ben, to: ana, amountCents: 1000 });

    a.deleteGroup(other);
    a.deleteGroup("missing");

    expect(store.getState().allSquare?.groupId).toBe(id);
    expect(store.getState().deletedGroup).toEqual({ groupName: "Lisbon", count: 1 });
  });

  it("keep the same actions object across changes", () => {
    const store = createTsepiStore(memory().adapter);
    const before = store.getState().actions;
    before.createGroup("Lisbon", ["Ana", "Ben"]);
    expect(store.getState().actions).toBe(before);
  });
});

describe("createTsepiStore persistence", () => {
  it("saves only version, groups and language in a persist envelope, and loads them back", () => {
    const storage = memory();
    const first = createTsepiStore(storage.adapter);
    first.getState().actions.createGroup("Lisbon", ["Ana", "Ben"]);
    first.getState().actions.setLanguage("el");

    expect(storage.saved()).toEqual({ state: appState(first), version: STORAGE_VERSION });

    const second = createTsepiStore(storage.adapter);
    expect(appState(second)).toEqual(appState(first));
  });

  it("loads old bare-AppState data, adds default categories and rewrites it as an envelope", () => {
    const old = asV1(twoGroups());
    old.groups[1]!.categories = ["Food", "Ski pass"];
    const storage = memory(JSON.stringify(old));

    const store = createTsepiStore(storage.adapter);

    expect(store.getState().groups.map((g) => g.id)).toEqual(["flat", "lisbon"]);
    expect(store.getState().groups[1]!.categories).toEqual([
      "food",
      "Ski pass",
      "supermarket",
      "gas",
    ]);
    expect(store.getState().language).toBeNull();
    expect(storage.saved()).toEqual({ state: appState(store), version: STORAGE_VERSION });
  });

  it("adds missing default categories to envelope data too", () => {
    const state = twoGroups();
    state.groups[0]!.categories = [];
    const store = createTsepiStore(
      memory(JSON.stringify({ state, version: STORAGE_VERSION })).adapter,
    );
    expect(store.getState().groups[0]!.categories).toEqual(["food", "supermarket", "gas"]);
  });

  it("migrates a version 1 envelope: built-in names become ids, the language is unset", () => {
    const old = asV1(twoGroups());
    old.groups[0]!.categories = ["Food", "Supermarket", "Gas", "Ski pass"];
    const store = createTsepiStore(memory(JSON.stringify({ state: old, version: 1 })).adapter);
    expect(store.getState().version).toBe(2);
    expect(store.getState().language).toBeNull();
    expect(store.getState().groups[0]!.categories).toEqual([
      "food",
      "supermarket",
      "gas",
      "Ski pass",
    ]);
  });

  it.each([
    ["broken JSON", "{not json"],
    ["a bare value", "42"],
    ["old data with the wrong version", JSON.stringify({ version: 3, groups: [] })],
    ["old data without groups", JSON.stringify({ version: 1 })],
    ["an envelope with bad state", JSON.stringify({ state: { version: 1 }, version: 1 })],
    [
      "an envelope from an unknown version",
      JSON.stringify({ state: twoGroups(), version: STORAGE_VERSION + 1 }),
    ],
  ])("falls back to the initial state on %s", (_label, raw) => {
    const store = createTsepiStore(memory(raw).adapter);
    expect(store.persist.hasHydrated()).toBe(true);
    expect(appState(store)).toEqual(initialState);
  });

  it("finishes hydrating at once with a sync adapter", () => {
    const store = createTsepiStore(memory(JSON.stringify(twoGroups())).adapter);
    expect(store.persist.hasHydrated()).toBe(true);
    expect(store.getState().groups).toHaveLength(2);
  });

  it("finishes hydrating later with an async adapter", async () => {
    const store = createTsepiStore(memory(JSON.stringify(twoGroups()), { async: true }).adapter);
    expect(store.persist.hasHydrated()).toBe(false);

    await new Promise<void>((resolve) => store.persist.onFinishHydration(() => resolve()));

    expect(store.persist.hasHydrated()).toBe(true);
    expect(store.getState().groups).toHaveLength(2);
  });

  it("doesn't save over stored data while an async load is still running", async () => {
    const stored = twoGroups();
    const before = JSON.stringify({ state: stored, version: STORAGE_VERSION });
    const storage = memory(before, { async: true });
    const store = createTsepiStore(storage.adapter);

    store.getState().actions.createGroup("Early", ["Ana", "Ben"]);
    expect(storage.raw()).toBe(before);

    await new Promise<void>((resolve) => store.persist.onFinishHydration(() => resolve()));
    expect(storage.raw()).toBe(before);
    expect(appState(store)).toEqual(stored);

    store.getState().actions.createGroup("Later", ["Ana", "Ben"]);
    expect(storage.saved()).toEqual({ state: appState(store), version: STORAGE_VERSION });
  });

  it("swallows load and save errors", async () => {
    const throwing: StorageAdapter = {
      load: () => {
        throw new Error("load");
      },
      save: () => {
        throw new Error("save");
      },
    };
    const rejecting: StorageAdapter = {
      load: () => Promise.reject(new Error("load")),
      save: () => Promise.reject(new Error("save")),
    };

    const sync = createTsepiStore(throwing);
    expect(sync.persist.hasHydrated()).toBe(true);
    expect(() => sync.getState().actions.createGroup("Lisbon", ["Ana", "Ben"])).not.toThrow();

    const async = createTsepiStore(rejecting);
    await new Promise<void>((resolve) => async.persist.onFinishHydration(() => resolve()));
    expect(appState(async)).toEqual(initialState);
    async.getState().actions.createGroup("Lisbon", ["Ana", "Ben"]);
    await Promise.resolve();
    expect(async.getState().groups).toHaveLength(1);
  });
});
