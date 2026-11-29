import { useMemo } from "react";
import { useFairshare } from "#shared/hooks/useFairshare";
import { type Overview, summarizeOverview } from "../utils/summarizeOverview";

export function useOverview({ activityLimit = 3 }: { activityLimit?: number } = {}): Overview {
  const groups = useFairshare((s) => s.groups);
  return useMemo(
    () => summarizeOverview({ version: 1, groups }, { activityLimit }),
    [groups, activityLimit],
  );
}
