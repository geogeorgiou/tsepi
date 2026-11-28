import { categoryEmoji } from "@fairshare/core";
import type { ReactNode } from "react";

export function CategoryTile({ category, children }: { category?: string; children?: ReactNode }) {
  return (
    <span
      aria-hidden="true"
      className="flex size-10 shrink-0 items-center justify-center rounded-[12px] border border-glass-border bg-transparent text-lg"
    >
      {children ?? categoryEmoji(category)}
    </span>
  );
}
