import {
  type Action,
  type AppState,
  type PersistedEnvelope,
  STORAGE_VERSION,
  deserialize,
  initialState,
  reducer,
} from "@tsepi/core";
import { TsepiProvider, type StorageAdapter } from "@tsepi/core/react";
import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement } from "react";
import { LanguageProvider } from "#shared/components/LanguageProvider";

export type SeedDispatch = (action: Action) => AppState;

const readEnvelope = (raw: string): AppState =>
  deserialize(JSON.stringify((JSON.parse(raw) as PersistedEnvelope).state));

export function renderWithTsepi(
  ui: ReactElement,
  {
    seed,
    language = "en",
  }: { seed?: (dispatch: SeedDispatch) => void; language?: string | null } = {},
) {
  let state: AppState = initialState;
  if (language) state = reducer(state, { type: "setLanguage", language });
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
    wrapper: ({ children }) => (
      <TsepiProvider storage={storage}>
        <LanguageProvider>{children}</LanguageProvider>
      </TsepiProvider>
    ),
  });
  return { ...result, user, state, saved: () => readEnvelope(stored) };
}

export const memberId = (state: AppState, groupId: string, name: string) =>
  state.groups.find((g) => g.id === groupId)!.members.find((m) => m.name === name)!.id;
