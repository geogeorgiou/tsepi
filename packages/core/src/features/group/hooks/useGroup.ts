import { useMemo } from "react";
import { useFairshare } from "../../shared/hooks/useFairshare";
import type { Group, GroupSummary, Id } from "../../shared/types";
import { summarizeGroup } from "../../shared/utils/split";

export function useGroup(groupId: Id | null): {
  group: Group | undefined;
  summary: GroupSummary | undefined;
} {
  const { state } = useFairshare();
  const group = state.groups.find((g) => g.id === groupId);
  const summary = useMemo(() => (group ? summarizeGroup(group) : undefined), [group]);
  return { group, summary };
}
