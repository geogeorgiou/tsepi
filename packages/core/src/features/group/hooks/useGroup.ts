import { useMemo } from "react";
import { useTsepi } from "#shared/hooks/useTsepi";
import type { Group, GroupSummary, Id } from "#shared/types";
import { summarizeGroup } from "#shared/utils/split";

export function useGroup(groupId: Id | null): {
  group: Group | undefined;
  summary: GroupSummary | undefined;
} {
  const group = useTsepi((s) => s.groups.find((g) => g.id === groupId));
  const summary = useMemo(() => (group ? summarizeGroup(group) : undefined), [group]);
  return { group, summary };
}
