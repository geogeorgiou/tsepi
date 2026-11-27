import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { parseAmountToCents } from "./money";
import { type Overview, summarizeOverview } from "./overview";
import { summarizeGroup } from "./split";
import { type Action, OTHER_CATEGORY, createId, deserialize, initialState, reducer } from "./store";
import type { AppState, Group, GroupSummary, Id } from "./types";

/**
 * The only platform-specific bit of state: where to persist it.
 * Web passes localStorage, mobile passes AsyncStorage.
 */
export interface StorageAdapter {
  load(): Promise<string | null> | string | null;
  save(value: string): Promise<void> | void;
}

interface Ctx {
  state: AppState;
  ready: boolean;
  dispatch: (a: Action) => void;
  createGroup: (name: string, memberNames: string[], currency?: string, me?: number | string) => Id;
}

const FairshareContext = createContext<Ctx | null>(null);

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

export function useFairshare(): Ctx {
  const ctx = useContext(FairshareContext);
  if (!ctx) throw new Error("useFairshare must be used inside <FairshareProvider>");
  return ctx;
}

export function useGroup(groupId: Id | null): {
  group: Group | undefined;
  summary: GroupSummary | undefined;
} {
  const { state } = useFairshare();
  const group = state.groups.find((g) => g.id === groupId);
  const summary = useMemo(() => (group ? summarizeGroup(group) : undefined), [group]);
  return { group, summary };
}

/** The cross-group overview (net, group cards, activity, to settle), memoised on state. */
export function useOverview({ activityLimit = 3 }: { activityLimit?: number } = {}): Overview {
  const { state } = useFairshare();
  return useMemo(() => summarizeOverview(state, { activityLimit }), [state, activityLimit]);
}

/**
 * All the add-expense form logic, shared verbatim by web and mobile.
 * The platform only renders inputs and wires them to these setters.
 */
export function useExpenseForm(group: Group) {
  const { dispatch } = useFairshare();
  const memberIds = group.members.map((m) => m.id);

  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [paidBy, setPaidBy] = useState<Id>(memberIds[0] ?? "");
  const [splitAmong, setSplitAmong] = useState<Id[]>(memberIds);
  const [category, setCategory] = useState<string>(group.categories[0] ?? OTHER_CATEGORY);
  const [customCategory, setCustomCategory] = useState("");

  // Keep selections valid when members are added/removed.
  const membersKey = memberIds.join("|");
  useEffect(() => {
    setPaidBy((p) => (memberIds.includes(p) ? p : (memberIds[0] ?? "")));
    setSplitAmong((s) => {
      const kept = s.filter((id) => memberIds.includes(id));
      const added = memberIds.filter((id) => !s.includes(id));
      return [...kept, ...added]; // new members join the split by default
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [membersKey]);

  const toggleSplitMember = (id: Id) =>
    setSplitAmong((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const amountCents = parseAmountToCents(amount);
  const resolvedCategory =
    category === OTHER_CATEGORY ? customCategory.trim() || OTHER_CATEGORY : category;
  const orderedSplit = memberIds.filter((id) => splitAmong.includes(id));

  const error =
    group.members.length === 0
      ? "Add people to the group first"
      : amount && amountCents === null
        ? "Enter a valid amount"
        : orderedSplit.length === 0
          ? "Pick at least one person to split with"
          : null;
  const canSubmit = !error && amountCents !== null && !!paidBy;

  const perPersonCents =
    amountCents && orderedSplit.length ? Math.floor(amountCents / orderedSplit.length) : 0;

  const submit = () => {
    if (!canSubmit || amountCents === null) return false;
    dispatch({
      type: "addExpense",
      groupId: group.id,
      expense: {
        description,
        amountCents,
        paidBy,
        splitAmong: orderedSplit,
        category: group.trackCategories ? resolvedCategory : undefined,
      },
    });
    setDescription("");
    setAmount("");
    setCustomCategory("");
    setSplitAmong(memberIds);
    return true;
  };

  return {
    fields: { description, amount, paidBy, splitAmong: orderedSplit, category, customCategory },
    set: {
      setDescription,
      setAmount,
      setPaidBy,
      setCategory,
      setCustomCategory,
      toggleSplitMember,
    },
    categoryOptions: [...group.categories, OTHER_CATEGORY],
    showCustomCategory: category === OTHER_CATEGORY,
    perPersonCents,
    error,
    canSubmit,
    submit,
  };
}
