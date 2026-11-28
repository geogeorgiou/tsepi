import { useEffect, useState } from "react";
import { useFairshare } from "#shared/hooks/useFairshare";
import type { Group, Id } from "#shared/types";
import { EXPENSE_ERRORS, MIN_SPLIT, expenseSchema } from "#shared/utils/expense";
import { parseAmountToCents } from "#shared/utils/money";
import { OTHER_CATEGORY } from "#shared/utils/store";

export function useExpenseForm(group: Group) {
  const { dispatch } = useFairshare();
  const memberIds = group.members.map((m) => m.id);

  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [paidBy, setPaidBy] = useState<Id>(memberIds[0] ?? "");
  const [splitAmong, setSplitAmong] = useState<Id[]>(memberIds);
  const [category, setCategory] = useState<string>(group.categories[0] ?? OTHER_CATEGORY);
  const [customCategory, setCustomCategory] = useState("");

  const membersKey = memberIds.join("|");
  useEffect(() => {
    setPaidBy((p) => (memberIds.includes(p) ? p : (memberIds[0] ?? "")));
    setSplitAmong((s) => {
      const kept = s.filter((id) => memberIds.includes(id));
      const added = memberIds.filter((id) => !s.includes(id));
      return [...kept, ...added];
    });
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [membersKey]);

  const toggleSplitMember = (id: Id) =>
    setSplitAmong((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const amountCents = parseAmountToCents(amount);
  const resolvedCategory =
    category === OTHER_CATEGORY ? customCategory.trim() || OTHER_CATEGORY : category;
  const orderedSplit = memberIds.filter((id) => splitAmong.includes(id));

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

  const error = memberIds.length < MIN_SPLIT ? EXPENSE_ERRORS.members : (issue?.message ?? null);
  const canSubmit = parsed.success;

  const perPersonCents =
    amountCents && orderedSplit.length ? Math.floor(amountCents / orderedSplit.length) : 0;

  const submit = () => {
    if (!parsed.success) return false;
    dispatch({ type: "addExpense", groupId: group.id, expense: parsed.data });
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
