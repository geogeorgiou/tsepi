import { button, cn, type ButtonIntent } from "@tsepi/theme/recipes";
import type { LucideIcon } from "lucide-react";
import type { ComponentProps } from "react";

export function Button({
  intent,
  block,
  icon: Icon,
  className,
  children,
  ...props
}: ComponentProps<"button"> & { intent?: ButtonIntent; block?: boolean; icon?: LucideIcon }) {
  const b = button({ intent, block, disabled: !!props.disabled });
  return (
    <button
      className={cn(b.root(), b.label(), "min-h-11 gap-2 whitespace-nowrap", className)}
      {...props}
    >
      {Icon && <Icon size={18} strokeWidth={2.4} aria-hidden="true" className="shrink-0" />}
      {children}
    </button>
  );
}
