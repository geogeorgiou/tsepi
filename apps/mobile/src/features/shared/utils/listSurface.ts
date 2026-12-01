import { cn } from "@tsepi/theme/recipes";

export const listSurface = (index: number, count: number) =>
  cn(
    "border-x border-border bg-surface px-4",
    index === 0 && "rounded-t-xl border-t pt-1",
    index === count - 1 && "rounded-b-xl border-b pb-1",
  );
