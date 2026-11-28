import { cn } from "@fairshare/theme/recipes";
import type { ReactNode } from "react";
import { Glass } from "./Glass";

/** A screen-sized glass list/card with padding, the mobile twin of the old `Card`. */
export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <Glass className={cn("gap-3 p-4", className)}>{children}</Glass>;
}
