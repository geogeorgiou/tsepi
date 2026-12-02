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
