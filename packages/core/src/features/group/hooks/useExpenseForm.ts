import { useState } from "react";
import { useTsepiActions } from "#shared/hooks/useTsepi";
import type { FormState, Group, Id } from "#shared/types";
import { OTHER_CATEGORY } from "#shared/utils/category";
import { EXPENSE_ERRORS, MIN_SPLIT, expenseSchema } from "#shared/utils/expense";
import { parseAmountToCents } from "#shared/utils/money";
import { toFormError } from "#shared/utils/formError";

export interface ExpenseFields {
  description: string;
  amount: string;
  paidBy: Id;
  splitAmong: Id[];
  category: string;
  customCategory: string;
}

export interface ExpenseSetters {
  setDescription: (description: string) => void;
  setAmount: (amount: string) => void;
  setPaidBy: (id: Id) => void;
  setCategory: (category: string) => void;
  setCustomCategory: (category: string) => void;
  toggleSplitMember: (id: Id) => void;
}

export type ExpenseForm = FormState<ExpenseFields, ExpenseSetters> & {
  categoryOptions: string[];
  showCustomCategory: boolean;
  perPersonCents: number;
};

export interface ExpenseFormOptions {
  categoryId?: (typed: string) => string;
}

export function useExpenseForm(group: Group, { categoryId }: ExpenseFormOptions = {}): ExpenseForm {
  const { addExpense } = useTsepiActions();
  const memberIds = group.members.map((m) => m.id);
  const defaultPayer =
    group.meId && memberIds.includes(group.meId) ? group.meId : (memberIds[0] ?? "");

  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [pickedPayer, setPaidBy] = useState<Id>(defaultPayer);
  const [excludedIds, setExcludedIds] = useState<ReadonlySet<Id>>(() => new Set());
  const [category, setCategory] = useState<string>(group.categories[0] ?? OTHER_CATEGORY);
  const [customCategory, setCustomCategory] = useState("");

  const paidBy = memberIds.includes(pickedPayer) ? pickedPayer : defaultPayer;
  const orderedSplit = memberIds.filter((id) => !excludedIds.has(id));

  const toggleSplitMember = (id: Id) =>
    setExcludedIds((s) => {
      const next = new Set(s);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  const amountCents = parseAmountToCents(amount);
  const typedCategory = customCategory.trim();
  const resolvedCategory =
    category !== OTHER_CATEGORY
      ? category
      : typedCategory
        ? (categoryId?.(typedCategory) ?? typedCategory)
        : OTHER_CATEGORY;

  const parsed = expenseSchema(memberIds).safeParse({
    description,
    amountCents,
    paidBy,
    splitAmong: orderedSplit,
    category: group.trackCategories ? resolvedCategory : undefined,
  });
  const issue = parsed.success
    ? null
    : parsed.error.issues.find((i) => amount || i.message !== EXPENSE_ERRORS.amount);

  const error = memberIds.length < MIN_SPLIT ? EXPENSE_ERRORS.members : toFormError(issue?.message);
  const canSubmit = parsed.success;

  const perPersonCents =
    amountCents && orderedSplit.length ? Math.floor(amountCents / orderedSplit.length) : 0;

  const submit = () => {
    if (!parsed.success) return null;
    addExpense(group.id, parsed.data);
    setDescription("");
    setAmount("");
    setCustomCategory("");
    setExcludedIds(new Set());
    return true as const;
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
