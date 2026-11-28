import { cn } from "@fairshare/theme/recipes";

export const rowClass = (first?: boolean) =>
  cn("flex-row items-center gap-3 py-3", !first && "border-t border-glass-divider");
