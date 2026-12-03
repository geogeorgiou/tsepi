import type { AppState, Id } from "../types";
import { type Action, initialState, reducer } from "./store";
import { type PersistedEnvelope, STORAGE_VERSION } from "./tsepiStore";

export type SeedDispatch = (action: Action) => AppState;
export type Seed = (dispatch: SeedDispatch) => unknown;

export const FIXTURE_GROUP_ID = "g";
export const FIXTURE_NAMES = ["empty", "lisbon", "lisbon-owing"] as const;
export type FixtureName = (typeof FIXTURE_NAMES)[number];

const memberIdIn = (state: AppState, name: string): Id =>
  state.groups.find((g) => g.id === FIXTURE_GROUP_ID)!.members.find((m) => m.name === name)!.id;

export const seedLisbon =
  ({ me = "Ana" }: { me?: string | null } = {}) =>
  (dispatch: SeedDispatch): AppState => {
    dispatch({ type: "setLanguage", language: "en" });
    return dispatch({
      type: "createGroup",
      id: FIXTURE_GROUP_ID,
      name: "Lisbon trip",
      memberNames: ["Ana", "Ben", "Cleo"],
      me: me ?? undefined,
    });
  };

export const seedLisbonOwing: Seed = (dispatch) => {
  const state = seedLisbon()(dispatch);
  const [ana, ben] = ["Ana", "Ben"].map((name) => memberIdIn(state, name));
  dispatch({
    type: "addExpense",
    groupId: FIXTURE_GROUP_ID,
    expense: { description: "Dinner", amountCents: 3000, paidBy: ben!, splitAmong: [ana!, ben!] },
  });
};

export const fixtures: Record<FixtureName, Seed> = {
  empty: () => undefined,
  lisbon: seedLisbon(),
  "lisbon-owing": seedLisbonOwing,
};

export function buildState(...seeds: Seed[]): AppState {
  let state = initialState;
  const dispatch: SeedDispatch = (action) => (state = reducer(state, action));
  for (const seed of seeds) seed(dispatch);
  return state;
}

export const toPersisted = (state: AppState): string =>
  JSON.stringify({ state, version: STORAGE_VERSION } satisfies PersistedEnvelope);

export function persistedFixture(name: FixtureName): string | null {
  return name === "empty" ? null : toPersisted(buildState(fixtures[name]));
}
