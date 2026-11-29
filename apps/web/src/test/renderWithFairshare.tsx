import {
  type Action,
  type AppState,
  type PersistedEnvelope,
  STORAGE_VERSION,
  deserialize,
  initialState,
  reducer,
} from "@fairshare/core";
import { FairshareProvider, type StorageAdapter } from "@fairshare/core/react";
import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement } from "react";

export type SeedDispatch = (action: Action) => AppState;

const readEnvelope = (raw: string): AppState =>
  deserialize(JSON.stringify((JSON.parse(raw) as PersistedEnvelope).state));

export function renderWithFairshare(
  ui: ReactElement,
  { seed }: { seed?: (dispatch: SeedDispatch) => void } = {},
) {
  let state: AppState = initialState;
  seed?.((action) => (state = reducer(state, action)));

  let stored = JSON.stringify({ state, version: STORAGE_VERSION } satisfies PersistedEnvelope);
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
  return { ...result, user, state, saved: () => readEnvelope(stored) };
}

export const memberId = (state: AppState, groupId: string, name: string) =>
  state.groups.find((g) => g.id === groupId)!.members.find((m) => m.name === name)!.id;
