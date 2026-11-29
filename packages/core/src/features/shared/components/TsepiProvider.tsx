import { useState, type ReactNode } from "react";
import { TsepiContext } from "../utils/context";
import { createTsepiStore, type StorageAdapter } from "../utils/tsepiStore";

export type { StorageAdapter } from "../utils/tsepiStore";

export function TsepiProvider({
  storage,
  children,
}: {
  storage: StorageAdapter;
  children: ReactNode;
}) {
  const [store] = useState(() => createTsepiStore(storage));
  return <TsepiContext.Provider value={store}>{children}</TsepiContext.Provider>;
}
