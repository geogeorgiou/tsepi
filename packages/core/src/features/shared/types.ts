export type Id = string;

export interface Member {
  id: Id;
  name: string;
}

export interface Expense {
  id: Id;
  description: string;
  /** Always integer cents — never floats for money. */
  amountCents: number;
  paidBy: Id;
  /** Members sharing this expense. Split equally among them. */
  splitAmong: Id[];
  category?: string;
  createdAt: number;
  /**
   * "settlement": a recorded payback ("Mark as paid"), `paidBy` = who paid, `splitAmong` = [who
   * received]. It moves balances but isn't spending: excluded from totals, categories, paid and
   * share. Unset = an ordinary expense (all data saved before settlements existed).
   */
  kind?: "settlement";
}

export interface Group {
  id: Id;
  name: string;
  currency: string;
  members: Member[];
  expenses: Expense[];
  /** Opt-in: show category picker + per-category totals. */
  trackCategories: boolean;
  categories: string[];
  createdAt: number;
  /**
   * The member who is the person using this device. Unset on groups saved before it existed
   * (and until they pick): such groups have no personal balance and stay out of the overview net.
   */
  meId?: Id;
}

export interface AppState {
  version: 1;
  groups: Group[];
}

export interface MemberStats {
  member: Member;
  /** What this person paid out of pocket. */
  paidCents: number;
  /** What this person consumed (their share of expenses). */
  shareCents: number;
  /** paid − share. Positive = is owed money, negative = owes money. */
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
