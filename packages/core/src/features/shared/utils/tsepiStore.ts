import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import { createStore } from "zustand/vanilla";
import type { AppState, Expense, Group, Id, Settlement } from "../types";
import { summarizeGroup } from "./split";
import { migrateAppState } from "./migrate";
import { type Action, createId, initialState, reducer } from "./store";

export interface StorageAdapter {
  load(): Promise<string | null> | string | null;
  save(value: string): Promise<void> | void;
}

export interface TsepiActions {
  createGroup: (name: string, memberNames: string[], currency?: string, me?: number | string) => Id;
  setMe: (groupId: Id, memberId: Id) => void;
  renameGroup: (groupId: Id, name: string) => void;
  deleteGroup: (groupId: Id) => void;
  addMember: (groupId: Id, name: string) => void;
  removeMember: (groupId: Id, memberId: Id) => void;
  addExpense: (groupId: Id, expense: Omit<Expense, "id" | "createdAt">) => void;
  recordSettlement: (groupId: Id, settlement: Settlement) => boolean;
  deleteExpense: (groupId: Id, expenseId: Id) => void;
  setTrackCategories: (groupId: Id, enabled: boolean) => void;
  setLanguage: (language: string) => void;
}

export interface AllSquare {
  groupId: Id;
  groupName: string;
  count: number;
}

export interface DeletedGroup {
  groupName: string;
  count: number;
}

export type TsepiState = AppState & {
  allSquare: AllSquare | null;
  deletedGroup: DeletedGroup | null;
  actions: TsepiActions;
};

export interface PersistedEnvelope {
  state: AppState;
  version: number;
}

export const STORAGE_NAME = "tsepi:v1";
export const STORAGE_VERSION = 2;
const LEGACY_VERSION = 0;

function toEnvelope(raw: string | null): string | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    if ("state" in parsed) return raw;
    return JSON.stringify({ state: parsed, version: LEGACY_VERSION });
  } catch {
    return null;
  }
}

const isPromiseLike = (v: unknown): v is PromiseLike<string | null> =>
  typeof (v as PromiseLike<unknown> | null)?.then === "function";

function adapterStorage(adapter: StorageAdapter): StateStorage {
  let loaded = false;
  const markLoaded = (envelope: string | null) => {
    loaded = true;
    return envelope;
  };
  return {
    getItem: () => {
      let raw: ReturnType<StorageAdapter["load"]>;
      try {
        raw = adapter.load();
      } catch {
        return markLoaded(null);
      }
      return isPromiseLike(raw)
        ? Promise.resolve(raw)
            .then(toEnvelope, () => null)
            .then(markLoaded)
        : markLoaded(toEnvelope(raw));
    },
    setItem: (_name, value) => {
      if (!loaded) return;
      try {
        void Promise.resolve(adapter.save(value)).catch(() => undefined);
      } catch {}
    },
    removeItem: () => undefined,
  };
}

const isSquare = (group: Group) => summarizeGroup(group).settlements.length === 0;

export function createTsepiStore(adapter: StorageAdapter) {
  return createStore<TsepiState>()(
    persist(
      (set, get) => {
        const run = (action: Action) => set((s) => reducer(s, action));
        const recordSettlement = (groupId: Id, { from, to, amountCents }: Settlement) => {
          const s = get();
          const next = reducer(s, { type: "recordSettlement", groupId, from, to, amountCents });
          const before = s.groups.find((g) => g.id === groupId);
          const after = next.groups.find((g) => g.id === groupId);
          const squaresGroup =
            !!before && !!after && before !== after && !isSquare(before) && isSquare(after);
          set(
            squaresGroup
              ? {
                  ...next,
                  allSquare: {
                    groupId,
                    groupName: after.name,
                    count: (s.allSquare?.count ?? 0) + 1,
                  },
                }
              : next,
          );
          return squaresGroup;
        };
        const actions = {
          createGroup: (name, memberNames, currency, me) => {
            const id = createId();
            run({ type: "createGroup", id, name, memberNames, currency, me });
            return id;
          },
          setMe: (groupId, memberId) => run({ type: "setMe", groupId, memberId }),
          renameGroup: (groupId, name) => run({ type: "renameGroup", groupId, name }),
          deleteGroup: (groupId) => {
            const s = get();
            const group = s.groups.find((g) => g.id === groupId);
            if (!group) return;
            set({
              ...reducer(s, { type: "deleteGroup", groupId }),
              allSquare: s.allSquare?.groupId === groupId ? null : s.allSquare,
              deletedGroup: { groupName: group.name, count: (s.deletedGroup?.count ?? 0) + 1 },
            });
          },
          addMember: (groupId, name) => run({ type: "addMember", groupId, name }),
          removeMember: (groupId, memberId) => run({ type: "removeMember", groupId, memberId }),
          addExpense: (groupId, expense) => run({ type: "addExpense", groupId, expense }),
          recordSettlement,
          deleteExpense: (groupId, expenseId) => run({ type: "deleteExpense", groupId, expenseId }),
          setTrackCategories: (groupId, enabled) =>
            run({ type: "setTrackCategories", groupId, enabled }),
          setLanguage: (language) => run({ type: "setLanguage", language }),
        } satisfies TsepiActions & Record<Exclude<Action["type"], "hydrate">, unknown>;
        return { ...initialState, allSquare: null, deletedGroup: null, actions };
      },
      {
        name: STORAGE_NAME,
        version: STORAGE_VERSION,
        storage: createJSONStorage(() => adapterStorage(adapter)),
        partialize: ({ version, groups, language }): AppState => ({ version, groups, language }),
        migrate: (persisted, fromVersion) =>
          fromVersion > STORAGE_VERSION
            ? initialState
            : (migrateAppState(persisted) ?? initialState),
        merge: (persisted, current) => ({
          ...current,
          ...reducer(current, {
            type: "hydrate",
            state: migrateAppState(persisted) ?? initialState,
          }),
        }),
      },
    ),
  );
}

export type TsepiStore = ReturnType<typeof createTsepiStore>;
