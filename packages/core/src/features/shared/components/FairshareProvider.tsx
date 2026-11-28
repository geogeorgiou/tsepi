import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { FairshareContext } from "../utils/context";
import { createId, deserialize, initialState, reducer } from "../utils/store";

/**
 * The only platform-specific bit of state: where to persist it.
 * Web passes localStorage, mobile passes AsyncStorage.
 */
export interface StorageAdapter {
  load(): Promise<string | null> | string | null;
  save(value: string): Promise<void> | void;
}

export function FairshareProvider({
  storage,
  children,
}: {
  storage: StorageAdapter;
  children: ReactNode;
}) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [ready, setReady] = useState(false);
  const storageRef = useRef(storage);

  useEffect(() => {
    let cancelled = false;
    // Unreadable storage should fall back to an empty state, not hang on load.
    void Promise.resolve()
      .then(() => storageRef.current.load())
      .catch(() => null)
      .then((raw) => {
        if (cancelled) return;
        dispatch({ type: "hydrate", state: deserialize(raw) });
        setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (ready) void storageRef.current.save(JSON.stringify(state));
  }, [state, ready]);

  const createGroup = useCallback(
    (name: string, memberNames: string[], currency?: string, me?: number | string) => {
      const id = createId();
      dispatch({ type: "createGroup", id, name, memberNames, currency, me });
      return id;
    },
    [],
  );

  const value = useMemo(
    () => ({ state, ready, dispatch, createGroup }),
    [state, ready, createGroup],
  );
  return <FairshareContext.Provider value={value}>{children}</FairshareContext.Provider>;
}
