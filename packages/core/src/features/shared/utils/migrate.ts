import type { AppState, Expense, Group } from "../types";
import { toCategoryId } from "./category";

const V1_FALLBACK_DESCRIPTION = { expense: "Expense", settlement: "Settlement" } as const;

function migrateExpenseV1(e: Expense): Expense {
  const fallback = V1_FALLBACK_DESCRIPTION[e.kind ?? "expense"];
  return {
    ...e,
    description: e.description === fallback ? "" : e.description,
    ...(e.category !== undefined && { category: toCategoryId(e.category) }),
  };
}

function migrateGroupV1(g: Group): Group {
  const seen = new Set<string>();
  const categories = g.categories.map(toCategoryId).filter((c) => {
    const key = c.toLowerCase();
    return !seen.has(key) && !!seen.add(key);
  });
  return { ...g, categories, expenses: g.expenses.map(migrateExpenseV1) };
}

export function migrateAppState(value: unknown): AppState | null {
  if (!value || typeof value !== "object") return null;
  const v = value as { version?: unknown; groups?: unknown; language?: unknown };
  if (!Array.isArray(v.groups)) return null;
  const groups = v.groups as Group[];
  if (v.version === 2) {
    return { version: 2, groups, language: typeof v.language === "string" ? v.language : null };
  }
  if (v.version === 1) return { version: 2, groups: groups.map(migrateGroupV1), language: null };
  return null;
}
