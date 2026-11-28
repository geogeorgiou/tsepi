import { cn } from "@fairshare/theme/recipes";
import type { LucideIcon } from "lucide-react";
import type { ButtonHTMLAttributes } from "react";
import { Glass } from "./Glass";

/** 44px round glass button with only an icon; `label` becomes its accessible name. */
export function IconCircle({
  icon: Icon,
  label,
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { icon: LucideIcon; label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cn("shrink-0 rounded-full", className)}
      {...props}
    >
      <Glass radius="full" className="size-11 items-center justify-center">
        <Icon size={20} strokeWidth={2.4} aria-hidden="true" />
      </Glass>
    </button>
  );
}
