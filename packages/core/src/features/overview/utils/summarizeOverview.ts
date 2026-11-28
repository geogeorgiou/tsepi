import { categorySwatchIndex, summarizeGroup } from "../../shared/utils/split";
import type { AppState, Expense, Group, Id } from "../../shared/types";

/**
 * The cross-group overview behind the mobile home screen and the web dashboard: everything those
 * screens render, so both apps stay thin renderers. Currencies are never added together: the net
 * covers EUR groups only, and only groups that know which member is me.
 */
export interface Overview {
  net: {
    cents: number;
    /** The N in "Net across N groups": EUR groups with "me" set. */
    groupCount: number;
    status: OverviewStatus;
  };
  groups: OverviewGroup[];
  activity: ActivityItem[];
  toSettle: MyTransfer[];
}

export type OverviewStatus = "owed" | "owes" | "settled";

const STATUS_LABELS: Record<OverviewStatus, string> = {
  owed: "You're owed overall",
  owes: "You owe overall",
  settled: "All settled",
};

/** The words for the net status pill on both home screens; apps add their own styling. */
export function overviewStatusLabel(status: OverviewStatus): string {
  return STATUS_LABELS[status];
}

export interface OverviewGroup {
  id: Id;
  name: string;
  currency: string;
  memberCount: number;
  totalCents: number;
  /** One or two letters for the group's tile: "Lisbon trip" → "LT", "Flat" → "FL". */
  initials: string;
  /** Stable per group (survives reordering); pass to `swatchAt()`. */
  swatchIndex: number;
  /** My balance in the group's own currency; null until "me" is picked. */
  myBalanceCents: number | null;
  /** Spending by category, biggest first; empty unless the group tracks categories. */
  categories: OverviewCategory[];
}

export interface OverviewCategory {
  category: string;
  totalCents: number;
  /** The category's position in the group's list; pass to `swatchAt()`. */
  swatchIndex: number;
}

export interface ActivityItem {
  id: Id;
  groupId: Id;
  groupName: string;
  currency: string;
  kind: "expense" | "settlement";
  description: string;
  amountCents: number;
  paidById: Id;
  paidByName: string;
  paidByMe: boolean;
  /** Settlements only: who received the money. */
  toName?: string;
  toMe?: boolean;
  /**
   * A settlement I'm part of, signed from my side: +amount when I received it, −amount when I
   * paid it. Show it signed and toned; null for expenses and for settlements between others.
   */
  mySignedCents: number | null;
  createdAt: number;
}

/** A suggested transfer involving me, phrased from my side ("Ben pays you", "You pay Ana"). */
export interface MyTransfer {
  groupId: Id;
  groupName: string;
  currency: string;
  direction: "you-pay" | "pays-you";
  counterpartyId: Id;
  counterpartyName: string;
  amountCents: number;
  /** Who pays and who receives: what `recordSettlement` takes for "Mark as paid". */
  fromId: Id;
  toId: Id;
}

export interface OverviewOptions {
  /** How many activity items to return. Mobile shows 3. */
  activityLimit?: number;
}

export function summarizeOverview(
  state: AppState,
  { activityLimit = 3 }: OverviewOptions = {},
): Overview {
  let netCents = 0;
  let groupCount = 0;
  const groups: OverviewGroup[] = [];
  const toSettle: MyTransfer[] = [];
  const activity: ActivityItem[] = [];

  for (const g of state.groups) {
    const summary = summarizeGroup(g);
    const me = g.meId && g.members.some((m) => m.id === g.meId) ? g.meId : undefined;
    const myBalanceCents = me
      ? (summary.members.find((m) => m.member.id === me)?.balanceCents ?? 0)
      : null;
    const nameOf = (id: Id) => g.members.find((m) => m.id === id)?.name ?? "?";

    if (myBalanceCents !== null && g.currency === "EUR") {
      netCents += myBalanceCents;
      groupCount++;
    }

    groups.push({
      id: g.id,
      name: g.name,
      currency: g.currency,
      memberCount: g.members.length,
      totalCents: summary.totalCents,
      initials: initialsOf(g.name),
      swatchIndex: hash(g.id),
      myBalanceCents,
      categories: g.trackCategories
        ? summary.byCategory.map((c) => ({ ...c, swatchIndex: categorySwatchIndex(g, c.category) }))
        : [],
    });

    if (me) {
      for (const t of summary.settlements) {
        if (t.from !== me && t.to !== me) continue;
        const counterpartyId = t.from === me ? t.to : t.from;
        toSettle.push({
          groupId: g.id,
          groupName: g.name,
          currency: g.currency,
          direction: t.from === me ? "you-pay" : "pays-you",
          counterpartyId,
          counterpartyName: nameOf(counterpartyId),
          amountCents: t.amountCents,
          fromId: t.from,
          toId: t.to,
        });
      }
    }

    for (const e of g.expenses) activity.push(activityItem(g, e, me, nameOf));
  }

  activity.sort((a, b) => b.createdAt - a.createdAt);

  return {
    net: {
      cents: netCents,
      groupCount,
      status: netCents > 0 ? "owed" : netCents < 0 ? "owes" : "settled",
    },
    groups,
    activity: activity.slice(0, Math.max(0, activityLimit)),
    toSettle,
  };
}

function activityItem(
  g: Group,
  e: Expense,
  me: Id | undefined,
  nameOf: (id: Id) => string,
): ActivityItem {
  const item: ActivityItem = {
    id: e.id,
    groupId: g.id,
    groupName: g.name,
    currency: g.currency,
    kind: e.kind === "settlement" ? "settlement" : "expense",
    description: e.description,
    amountCents: e.amountCents,
    paidById: e.paidBy,
    paidByName: nameOf(e.paidBy),
    paidByMe: !!me && e.paidBy === me,
    mySignedCents: null,
    createdAt: e.createdAt,
  };
  const to = e.splitAmong[0];
  if (item.kind === "settlement" && to !== undefined) {
    item.toName = nameOf(to);
    item.toMe = !!me && to === me;
    if (item.toMe) item.mySignedCents = e.amountCents;
    else if (item.paidByMe) item.mySignedCents = -e.amountCents;
  }
  return item;
}

function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const letters = words.length > 1 ? words[0]!.charAt(0) + words[1]!.charAt(0) : name.slice(0, 2);
  return letters.toUpperCase();
}

function hash(key: string): number {
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return h;
}
