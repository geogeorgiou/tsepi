import { type Action, type AppState, deserialize, initialState, reducer } from "@fairshare/core";
import { FairshareProvider, type StorageAdapter } from "@fairshare/core/react";
import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement } from "react";

export type SeedDispatch = (action: Action) => AppState;

/**
 * Renders `ui` inside a FairshareProvider backed by in-memory storage. `seed` dispatches real
 * actions to build the starting state; each dispatch returns the state so far, and the returned
 * `state` is the seeded state, so tests can read the ids the reducer generated. `saved()` reads
 * back whatever the app last persisted.
 */
export function renderWithFairshare(
  ui: ReactElement,
  { seed }: { seed?: (dispatch: SeedDispatch) => void } = {},
) {
  let state: AppState = initialState;
  seed?.((action) => (state = reducer(state, action)));

  let stored = JSON.stringify(state);
  const storage: StorageAdapter = {
    load: () => stored,
    save: (value) => {
      stored = value;
    },
  };

  const user = userEvent.setup();
  const result = render(ui, {
    wrapper: ({ children }) => <FairshareProvider storage={storage}>{children}</FairshareProvider>,
  });
  return { ...result, user, state, saved: () => deserialize(stored) };
}

export const memberId = (state: AppState, groupId: string, name: string) =>
  state.groups.find((g) => g.id === groupId)!.members.find((m) => m.name === name)!.id;
