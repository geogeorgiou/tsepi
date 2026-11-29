import { useContext, useSyncExternalStore } from "react";
import { useStore } from "zustand";
import { TsepiContext } from "../utils/context";
import type { TsepiActions, TsepiState, TsepiStore } from "../utils/tsepiStore";

function useTsepiStore(): TsepiStore {
  const store = useContext(TsepiContext);
  if (!store) throw new Error("useTsepi must be used inside <TsepiProvider>");
  return store;
}

export function useTsepi<T>(selector: (s: TsepiState) => T): T {
  return useStore(useTsepiStore(), selector);
}

const selectActions = (s: TsepiState) => s.actions;

export function useTsepiActions(): TsepiActions {
  return useStore(useTsepiStore(), selectActions);
}

export function useHydrated(): boolean {
  const store = useTsepiStore();
  return useSyncExternalStore(
    (onChange) => store.persist.onFinishHydration(onChange),
    () => store.persist.hasHydrated(),
  );
}
