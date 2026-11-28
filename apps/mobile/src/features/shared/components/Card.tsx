import { cn } from "@fairshare/theme/recipes";
import type { ReactNode } from "react";
import { Glass } from "./Glass";

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <Glass className={cn("gap-3 p-4", className)}>{children}</Glass>;
}
