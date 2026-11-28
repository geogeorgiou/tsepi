import { useEffect, useState } from "react";
import { useFairshare } from "../../shared/hooks/useFairshare";
import type { Group, Id } from "../../shared/types";
import { parseAmountToCents } from "../../shared/utils/money";
import { OTHER_CATEGORY } from "../../shared/utils/store";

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
