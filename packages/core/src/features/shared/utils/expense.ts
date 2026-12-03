import { z } from "zod";
import type { Expense, FormErrorCode, Id } from "../types";

export const MIN_SPLIT = 2;

export const EXPENSE_ERRORS = {
  members: "notEnoughMembers",
  amount: "amountInvalid",
  paidBy: "payerRequired",
  split: "splitTooSmall",
} as const satisfies Record<string, FormErrorCode>;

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

export function myCashFlow(e: Expense, meId: Id | undefined): number | null {
  if (!meId) return null;
  if (e.paidBy === meId) return -e.amountCents;
  if (e.kind === "settlement" && e.splitAmong[0] === meId) return e.amountCents;
  return null;
}
