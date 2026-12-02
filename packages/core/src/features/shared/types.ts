export type Id = string;

export interface Member {
  id: Id;
  name: string;
}

export interface Expense {
  id: Id;
  description: string;
  amountCents: number;
  paidBy: Id;
  splitAmong: Id[];
  category?: string;
  createdAt: number;
  kind?: "settlement";
}

export interface Group {
  id: Id;
  name: string;
  currency: string;
  members: Member[];
  expenses: Expense[];
  trackCategories: boolean;
  categories: string[];
  createdAt: number;
  meId?: Id;
}

export interface AppState {
  version: 2;
  groups: Group[];
  language: string | null;
}

export interface MemberStats {
  member: Member;
  paidCents: number;
  shareCents: number;
  balanceCents: number;
}

export interface Settlement {
  from: Id;
  to: Id;
  amountCents: number;
}

export interface GroupSummary {
  totalCents: number;
  members: MemberStats[];
  byCategory: { category: string; totalCents: number }[];
  settlements: Settlement[];
}

export type FormErrorCode =
  | "groupNameRequired"
  | "currencyRequired"
  | "memberNameRequired"
  | "memberDuplicate"
  | "notEnoughMembers"
  | "amountInvalid"
  | "payerRequired"
  | "splitTooSmall";

export interface FormState<Fields, Setters, Result = true> {
  fields: Fields;
  set: Setters;
  error: FormErrorCode | null;
  canSubmit: boolean;
  submit: () => Result | null;
}
