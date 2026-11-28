import type { Group, GroupSummary, Id, MemberStats, Settlement } from "../types";

/**
 * Split an amount equally. Leftover cents (e.g. €10 / 3) go one-by-one to the
 * first members in the list, so shares always sum to exactly the total.
 */
export function splitEqually(amountCents: number, memberIds: Id[]): Map<Id, number> {
  const shares = new Map<Id, number>();
  const n = memberIds.length;
  if (n === 0) return shares;
  const base = Math.floor(amountCents / n);
  let remainder = amountCents - base * n;
  for (const id of memberIds) {
    shares.set(id, base + (remainder > 0 ? 1 : 0));
    if (remainder > 0) remainder--;
  }
  return shares;
}

/**
 * "Simplify debts": turn everyone's net balance into the smallest practical set
 * of payments. Greedy: biggest debtor pays biggest creditor until one is settled.
 */
export function simplifyDebts(balances: { id: Id; balanceCents: number }[]): Settlement[] {
  const debtors = balances
    .filter((b) => b.balanceCents < 0)
    .map((b) => ({ id: b.id, amount: -b.balanceCents }))
    .sort((a, b) => b.amount - a.amount);
  const creditors = balances
    .filter((b) => b.balanceCents > 0)
    .map((b) => ({ id: b.id, amount: b.balanceCents }))
    .sort((a, b) => b.amount - a.amount);

  const settlements: Settlement[] = [];
  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const d = debtors[i]!;
    const c = creditors[j]!;
    const amount = Math.min(d.amount, c.amount);
    if (amount > 0) settlements.push({ from: d.id, to: c.id, amountCents: amount });
    d.amount -= amount;
    c.amount -= amount;
    if (d.amount === 0) i++;
    if (c.amount === 0) j++;
  }
  return settlements;
}

/**
 * A category's colour slot: its position in the group's list (pass to `swatchAt()`), so colours
 * stay put when spending reorders the breakdown. Categories not in the list take the next slot.
 */
export function categorySwatchIndex(group: Pick<Group, "categories">, category: string): number {
  const i = group.categories.indexOf(category);
  return i === -1 ? group.categories.length : i;
}

export function summarizeGroup(group: Group): GroupSummary {
  const stats = new Map<Id, MemberStats>(
    group.members.map((m) => [m.id, { member: m, paidCents: 0, shareCents: 0, balanceCents: 0 }]),
  );
  const categories = new Map<string, number>();
  /** Net settlements per member: paid back (+) minus received (−). */
  const settled = new Map<Id, number>();
  let totalCents = 0;

  for (const e of group.expenses) {
    if (e.kind === "settlement") {
      const to = e.splitAmong[0];
      settled.set(e.paidBy, (settled.get(e.paidBy) ?? 0) + e.amountCents);
      if (to !== undefined) settled.set(to, (settled.get(to) ?? 0) - e.amountCents);
      continue;
    }
    totalCents += e.amountCents;
    const payer = stats.get(e.paidBy);
    if (payer) payer.paidCents += e.amountCents;

    for (const [id, share] of splitEqually(e.amountCents, e.splitAmong)) {
      const s = stats.get(id);
      if (s) s.shareCents += share;
    }

    const cat = e.category ?? "Uncategorized";
    categories.set(cat, (categories.get(cat) ?? 0) + e.amountCents);
  }

  const members = [...stats.values()].map((s) => ({
    ...s,
    balanceCents: s.paidCents - s.shareCents + (settled.get(s.member.id) ?? 0),
  }));

  return {
    totalCents,
    members,
    byCategory: [...categories]
      .map(([category, total]) => ({ category, totalCents: total }))
      .sort((a, b) => b.totalCents - a.totalCents),
    settlements: simplifyDebts(
      members.map((m) => ({ id: m.member.id, balanceCents: m.balanceCents })),
    ),
  };
}
