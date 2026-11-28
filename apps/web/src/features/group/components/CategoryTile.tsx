import { categoryEmoji } from "@fairshare/core";

export function CategoryTile({ category, color }: { category?: string; color?: string }) {
  return (
    <span
      aria-hidden="true"
      className="flex size-10 shrink-0 items-center justify-center rounded-[12px] border-[1.5px] border-glass-border bg-transparent text-lg"
      style={color ? { borderColor: color } : undefined}
    >
      {categoryEmoji(category)}
    </span>
  );
}
