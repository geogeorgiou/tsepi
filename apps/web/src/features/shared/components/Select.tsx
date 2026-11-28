import { cn, input } from "@fairshare/theme/recipes";
import type { SelectHTMLAttributes } from "react";

export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={input({ class: cn("min-h-11", className) })} {...props} />;
}
