import type { RankedCategory } from "./rankCategories";

type Share = Pick<RankedCategory, "percent" | "tiny">;

export function shareText({ percent, tiny }: Share): string {
  return tiny ? "<1%" : `${percent}%`;
}

export function spokenShare({ percent, tiny }: Share): string {
  return tiny ? "less than 1 percent" : `${percent} percent`;
}
