import { useMemo } from "react";
import { useTsepi } from "#shared/hooks/useTsepi";
import { initialState } from "#shared/utils/store";
import { type Overview, summarizeOverview } from "../utils/summarizeOverview";

export function useOverview({ activityLimit = 3 }: { activityLimit?: number } = {}): Overview {
  const groups = useTsepi((s) => s.groups);
  return useMemo(
    () => summarizeOverview({ ...initialState, groups }, { activityLimit }),
    [groups, activityLimit],
  );
}
