import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import { createStore } from "zustand/vanilla";
import type { AppState, Expense, Id, Settlement } from "../types";
import { type Action, createId, initialState, isAppState, reducer } from "./store";

export interface StorageAdapter {
  load(): Promise<string | null> | string | null;
  save(value: string): Promise<void> | void;
}

export interface FairshareActions {
  createGroup: (name: string, memberNames: string[], currency?: string, me?: number | string) => Id;
  setMe: (groupId: Id, memberId: Id) => void;
  renameGroup: (groupId: Id, name: string) => void;
  deleteGroup: (groupId: Id) => void;
  addMember: (groupId: Id, name: string) => void;
  removeMember: (groupId: Id, memberId: Id) => void;
  addExpense: (groupId: Id, expense: Omit<Expense, "id" | "createdAt">) => void;
  recordSettlement: (groupId: Id, settlement: Settlement) => void;
  deleteExpense: (groupId: Id, expenseId: Id) => void;
  setTrackCategories: (groupId: Id, enabled: boolean) => void;
}

export type FairshareState = AppState & { actions: FairshareActions };

export interface PersistedEnvelope {
  state: AppState;
  version: number;
}

export const STORAGE_NAME = "fairshare:v1";
export const STORAGE_VERSION = 1;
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

export function createFairshareStore(adapter: StorageAdapter) {
  return createStore<FairshareState>()(
    persist(
      (set) => {
        const run = (action: Action) => set((s) => reducer(s, action));
        const actions = {
          createGroup: (name, memberNames, currency, me) => {
            const id = createId();
            run({ type: "createGroup", id, name, memberNames, currency, me });
            return id;
          },
          setMe: (groupId, memberId) => run({ type: "setMe", groupId, memberId }),
          renameGroup: (groupId, name) => run({ type: "renameGroup", groupId, name }),
          deleteGroup: (groupId) => run({ type: "deleteGroup", groupId }),
          addMember: (groupId, name) => run({ type: "addMember", groupId, name }),
          removeMember: (groupId, memberId) => run({ type: "removeMember", groupId, memberId }),
          addExpense: (groupId, expense) => run({ type: "addExpense", groupId, expense }),
          recordSettlement: (groupId, { from, to, amountCents }) =>
            run({ type: "recordSettlement", groupId, from, to, amountCents }),
          deleteExpense: (groupId, expenseId) => run({ type: "deleteExpense", groupId, expenseId }),
          setTrackCategories: (groupId, enabled) =>
            run({ type: "setTrackCategories", groupId, enabled }),
        } satisfies FairshareActions & Record<Exclude<Action["type"], "hydrate">, unknown>;
        return { ...initialState, actions };
      },
      {
        name: STORAGE_NAME,
        version: STORAGE_VERSION,
        storage: createJSONStorage(() => adapterStorage(adapter)),
        partialize: ({ version, groups }): AppState => ({ version, groups }),
        migrate: (persisted, fromVersion) =>
          fromVersion === LEGACY_VERSION ? persisted : initialState,
        merge: (persisted, current) => ({
          ...current,
          ...reducer(current, {
            type: "hydrate",
            state: isAppState(persisted) ? persisted : initialState,
          }),
        }),
      },
    ),
  );
}

export type FairshareStore = ReturnType<typeof createFairshareStore>;
