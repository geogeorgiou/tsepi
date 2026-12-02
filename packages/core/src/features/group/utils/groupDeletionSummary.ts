import type { Group } from "#shared/types";
import { summarizeGroup } from "#shared/utils/split";

export interface GroupDeletionSummary {
  expenseCount: number;
  settlementCount: number;
  memberCount: number;
  unsettledCents: number;
}

export function groupDeletionSummary(group: Group): GroupDeletionSummary {
  const settlementCount = group.expenses.filter((e) => e.kind === "settlement").length;
  return {
    expenseCount: group.expenses.length - settlementCount,
    settlementCount,
    memberCount: group.members.length,
    unsettledCents: summarizeGroup(group).settlements.reduce((sum, s) => sum + s.amountCents, 0),
  };
}

export type DeletionStatKind = "expenses" | "settlements" | "people";

export interface DeletionStat {
  kind: DeletionStatKind;
  count: number;
}

export function deletionStats(summary: GroupDeletionSummary): DeletionStat[] {
  const stats: DeletionStat[] = [
    { kind: "expenses", count: summary.expenseCount },
    { kind: "settlements", count: summary.settlementCount },
    { kind: "people", count: summary.memberCount },
  ];
  return stats.filter((s) => s.kind !== "settlements" || s.count > 0);
}
