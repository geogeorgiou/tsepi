import type { AppState, Expense, Group, Id } from "../types";
import { expenseSchema } from "./expense";

export const DEFAULT_CATEGORIES = ["Food", "Supermarket", "Gas"] as const;
export const OTHER_CATEGORY = "Other";

export const initialState: AppState = { version: 1, groups: [] };

export function createId(): Id {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}

export type Action =
  | { type: "hydrate"; state: AppState }
  | {
      type: "createGroup";
      id: Id;
      name: string;
      memberNames: string[];
      currency?: string;
      me?: number | string;
    }
  | { type: "setMe"; groupId: Id; memberId: Id }
  | { type: "renameGroup"; groupId: Id; name: string }
  | { type: "deleteGroup"; groupId: Id }
  | { type: "addMember"; groupId: Id; name: string }
  | { type: "removeMember"; groupId: Id; memberId: Id }
  | { type: "addExpense"; groupId: Id; expense: Omit<Expense, "id" | "createdAt"> }
  | { type: "recordSettlement"; groupId: Id; from: Id; to: Id; amountCents: number }
  | { type: "deleteExpense"; groupId: Id; expenseId: Id }
  | { type: "setTrackCategories"; groupId: Id; enabled: boolean };

function updateGroup(state: AppState, groupId: Id, fn: (g: Group) => Group): AppState {
  return { ...state, groups: state.groups.map((g) => (g.id === groupId ? fn(g) : g)) };
}

const clean = (s: string) => s.trim().replace(/\s+/g, " ");

export function canRemoveMember(group: Group, memberId: Id): boolean {
  return !group.expenses.some((e) => e.paidBy === memberId || e.splitAmong.includes(memberId));
}

function withDefaultCategories(g: Group): Group {
  const has = new Set(g.categories.map((c) => c.toLowerCase()));
  const missing = DEFAULT_CATEGORIES.filter((c) => !has.has(c.toLowerCase()));
  return missing.length ? { ...g, categories: [...g.categories, ...missing] } : g;
}

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "hydrate":
      return { ...action.state, groups: action.state.groups.map(withDefaultCategories) };

    case "createGroup": {
      const name = clean(action.name);
      if (!name) return state;
      const seen = new Set<string>();
      const members = action.memberNames
        .map(clean)
        .filter((n) => n && !seen.has(n.toLowerCase()) && seen.add(n.toLowerCase()))
        .map((n) => ({ id: createId(), name: n }));
      const meName = clean(
        typeof action.me === "number" ? (action.memberNames[action.me] ?? "") : (action.me ?? ""),
      ).toLowerCase();
      const meId = meName ? members.find((m) => m.name.toLowerCase() === meName)?.id : undefined;
      const group: Group = {
        id: action.id,
        name,
        currency: action.currency ?? "EUR",
        members,
        expenses: [],
        trackCategories: false,
        categories: [...DEFAULT_CATEGORIES],
        createdAt: Date.now(),
        ...(meId && { meId }),
      };
      return { ...state, groups: [group, ...state.groups] };
    }

    case "setMe":
      return updateGroup(state, action.groupId, (g) =>
        g.members.some((m) => m.id === action.memberId) ? { ...g, meId: action.memberId } : g,
      );

    case "renameGroup":
      return clean(action.name)
        ? updateGroup(state, action.groupId, (g) => ({ ...g, name: clean(action.name) }))
        : state;

    case "deleteGroup":
      return { ...state, groups: state.groups.filter((g) => g.id !== action.groupId) };

    case "addMember":
      return updateGroup(state, action.groupId, (g) => {
        const name = clean(action.name);
        if (!name || g.members.some((m) => m.name.toLowerCase() === name.toLowerCase())) return g;
        return { ...g, members: [...g.members, { id: createId(), name }] };
      });

    case "removeMember":
      return updateGroup(state, action.groupId, (g) =>
        canRemoveMember(g, action.memberId)
          ? {
              ...g,
              members: g.members.filter((m) => m.id !== action.memberId),
              meId: g.meId === action.memberId ? undefined : g.meId,
            }
          : g,
      );

    case "addExpense":
      return updateGroup(state, action.groupId, (g) => {
        const parsed = expenseSchema(g.members.map((m) => m.id)).safeParse(action.expense);
        if (!parsed.success) return g;
        const e = parsed.data;

        const category = e.category ? clean(e.category) : undefined;
        const categories =
          category &&
          category.toLowerCase() !== OTHER_CATEGORY.toLowerCase() &&
          !g.categories.some((c) => c.toLowerCase() === category.toLowerCase())
            ? [...g.categories, category]
            : g.categories;

        const expense: Expense = {
          ...e,
          description: clean(e.description) || "Expense",
          category: g.trackCategories ? category : undefined,
          id: createId(),
          createdAt: Date.now(),
        };
        return { ...g, categories, expenses: [expense, ...g.expenses] };
      });

    case "recordSettlement":
      return updateGroup(state, action.groupId, (g) => {
        const { from, to, amountCents } = action;
        const ids = new Set(g.members.map((m) => m.id));
        if (from === to || !ids.has(from) || !ids.has(to) || !(amountCents > 0)) return g;
        const settlement: Expense = {
          id: createId(),
          kind: "settlement",
          description: "Settlement",
          amountCents: Math.round(amountCents),
          paidBy: from,
          splitAmong: [to],
          createdAt: Date.now(),
        };
        return { ...g, expenses: [settlement, ...g.expenses] };
      });

    case "deleteExpense":
      return updateGroup(state, action.groupId, (g) => ({
        ...g,
        expenses: g.expenses.filter((e) => e.id !== action.expenseId),
      }));

    case "setTrackCategories":
      return updateGroup(state, action.groupId, (g) => ({ ...g, trackCategories: action.enabled }));
  }
}

export function isAppState(value: unknown): value is AppState {
  const v = value as AppState | null | undefined;
  return !!v && v.version === 1 && Array.isArray(v.groups);
}

export function deserialize(raw: string | null): AppState {
  if (!raw) return initialState;
  try {
    const parsed: unknown = JSON.parse(raw);
    return isAppState(parsed) ? parsed : initialState;
  } catch {
    return initialState;
  }
}
