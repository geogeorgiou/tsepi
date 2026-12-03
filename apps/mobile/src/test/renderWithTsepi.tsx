import { type Group, type AppState, type PersistedEnvelope, deserialize } from "@tsepi/core";
import { type Seed, buildState, toPersisted } from "@tsepi/core/fixtures";
import { TsepiProvider, useTsepi, type StorageAdapter } from "@tsepi/core/react";
import { render, userEvent } from "@testing-library/react-native";
import type { ReactElement, ReactNode } from "react";
import { LanguageProvider } from "#shared/components/LanguageProvider";

export type { SeedDispatch } from "@tsepi/core/fixtures";

const readEnvelope = (raw: string): AppState =>
  deserialize(JSON.stringify((JSON.parse(raw) as PersistedEnvelope).state));

export async function renderWithTsepi(
  ui: ReactElement,
  { seed, language = "en" }: { seed?: Seed; language?: string | null } = {},
) {
  const state = buildState(
    (dispatch) => language && dispatch({ type: "setLanguage", language }),
    seed ?? (() => undefined),
  );

  let stored = toPersisted(state);
  const storage: StorageAdapter = {
    load: () => stored,
    save: (value) => {
      stored = value;
    },
  };

  const user = userEvent.setup();
  const result = await render(ui, {
    wrapper: ({ children }: { children: ReactNode }) => (
      <TsepiProvider storage={storage}>
        <LanguageProvider>{children}</LanguageProvider>
      </TsepiProvider>
    ),
  });
  return { ...result, user, state, saved: () => readEnvelope(stored) };
}

export const memberId = (state: AppState, groupId: string, name: string) =>
  state.groups.find((g) => g.id === groupId)!.members.find((m) => m.name === name)!.id;

export const groupOf = (state: AppState, groupId = "g") =>
  state.groups.find((g) => g.id === groupId)!;

export function WithGroup({
  id = "g",
  children,
}: {
  id?: string;
  children: (group: Group) => ReactElement;
}) {
  const group = useTsepi((s) => s.groups.find((g) => g.id === id));
  return group ? children(group) : null;
}
