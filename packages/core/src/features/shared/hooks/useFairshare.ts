import { useContext, useSyncExternalStore } from "react";
import { useStore } from "zustand";
import { FairshareContext } from "../utils/context";
import type { FairshareActions, FairshareState, FairshareStore } from "../utils/fairshareStore";

function useFairshareStore(): FairshareStore {
  const store = useContext(FairshareContext);
  if (!store) throw new Error("useFairshare must be used inside <FairshareProvider>");
  return store;
}

export function useFairshare<T>(selector: (s: FairshareState) => T): T {
  return useStore(useFairshareStore(), selector);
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
