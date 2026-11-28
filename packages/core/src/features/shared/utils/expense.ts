import { z } from "zod";
import type { Id } from "../types";

export const MIN_SPLIT = 2;

export const EXPENSE_ERRORS = {
  members: `Add at least ${MIN_SPLIT} people to the group first`,
  amount: "Enter a valid amount",
  paidBy: "Pick who paid",
  split: `Pick at least ${MIN_SPLIT} people to split with`,
} as const;

export function expenseSchema(memberIds: readonly Id[]) {
  const member = (error: string) => z.string().refine((id) => memberIds.includes(id), { error });
  return z.object({
    description: z.string(),
    amountCents: z
      .number({ error: EXPENSE_ERRORS.amount })
      .int({ error: EXPENSE_ERRORS.amount })
      .positive({ error: EXPENSE_ERRORS.amount }),
    paidBy: member(EXPENSE_ERRORS.paidBy),
    splitAmong: z
      .array(member(EXPENSE_ERRORS.split), { error: EXPENSE_ERRORS.split })
      .min(MIN_SPLIT, { error: EXPENSE_ERRORS.split })
      .refine((ids) => new Set(ids).size === ids.length, { error: EXPENSE_ERRORS.split }),
    category: z.string().optional(),
  });
}

export type ExpenseInput = z.infer<ReturnType<typeof expenseSchema>>;
