import { useCallback, useContext, useSyncExternalStore } from "react";
import { useStore } from "zustand";
import { type Ctx, FairshareContext } from "../utils/context";
import type { FairshareActions, FairshareState, FairshareStore } from "../utils/fairshareStore";
import { type Action, reducer } from "../utils/store";

function useFairshareStore(): FairshareStore {
  const store = useContext(FairshareContext);
  if (!store) throw new Error("useFairshare must be used inside <FairshareProvider>");
  return store;
}

const selectAll = (s: FairshareState) => s;

export function useFairshare<T>(selector: (s: FairshareState) => T): T;
export function useFairshare(): Ctx;
export function useFairshare<T>(selector?: (s: FairshareState) => T): T | Ctx {
  const store = useFairshareStore();
  const selected = useStore<FairshareStore, T | FairshareState>(store, selector ?? selectAll);
  const ready = useHydrated();
  const dispatch = useCallback(
    (action: Action) => store.setState((s) => reducer(s, action)),
    [store],
  );
  if (selector) return selected as T;
  const state = selected as FairshareState;
  return { state, ready, dispatch, createGroup: state.actions.createGroup };
}

const selectActions = (s: FairshareState) => s.actions;

export function useFairshareActions(): FairshareActions {
  return useStore(useFairshareStore(), selectActions);
}

export function useHydrated(): boolean {
  const store = useFairshareStore();
  return useSyncExternalStore(
    (onChange) => store.persist.onFinishHydration(onChange),
    () => store.persist.hasHydrated(),
  );
}
