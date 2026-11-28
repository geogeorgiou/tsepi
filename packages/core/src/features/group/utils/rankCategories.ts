import type { GroupSummary } from "#shared/types";

export interface RankedCategory {
  category: string;
  totalCents: number;
  percent: number;
  barRatio: number;
  tiny: boolean;
}

export function rankCategories(
  summary: Pick<GroupSummary, "totalCents" | "byCategory">,
): RankedCategory[] {
  const max = Math.max(0, ...summary.byCategory.map((c) => c.totalCents));
  return summary.byCategory
    .filter((c) => c.totalCents > 0)
    .map(({ category, totalCents }) => {
      const share = summary.totalCents > 0 ? totalCents / summary.totalCents : 0;
      const percent = Math.round(share * 100);
      return {
        category,
        totalCents,
        percent,
        barRatio: max > 0 ? totalCents / max : 0,
        tiny: percent === 0 && totalCents > 0,
      };
    });
}
