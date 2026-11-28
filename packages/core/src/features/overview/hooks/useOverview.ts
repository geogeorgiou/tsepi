import { useMemo } from "react";
import { useFairshare } from "#shared/hooks/useFairshare";
import { type Overview, summarizeOverview } from "../utils/summarizeOverview";

export function useOverview({ activityLimit = 3 }: { activityLimit?: number } = {}): Overview {
  const { state } = useFairshare();
  return useMemo(() => summarizeOverview(state, { activityLimit }), [state, activityLimit]);
}
