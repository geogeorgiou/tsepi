import { cn, input } from "@fairshare/theme/recipes";
import type { InputHTMLAttributes } from "react";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={input({ class: cn("min-h-11 placeholder:text-fg-muted", className) })}
      {...props}
    />
  );
}
