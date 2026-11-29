import { useState, type ReactNode } from "react";
import { FairshareContext } from "../utils/context";
import { createFairshareStore, type StorageAdapter } from "../utils/fairshareStore";

export type { StorageAdapter } from "../utils/fairshareStore";

export function FairshareProvider({
  storage,
  children,
}: {
  storage: StorageAdapter;
  children: ReactNode;
}) {
  const [store] = useState(() => createFairshareStore(storage));
  return <FairshareContext.Provider value={store}>{children}</FairshareContext.Provider>;
}
