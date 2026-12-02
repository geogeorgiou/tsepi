import type { RankedCategory } from "./rankCategories";

type Share = Pick<RankedCategory, "percent" | "tiny">;

export function shareText({ percent, tiny }: Share): string {
  return tiny ? "<1%" : `${percent}%`;
}
