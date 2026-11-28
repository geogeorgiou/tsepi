import { button, cn, type ButtonIntent } from "@fairshare/theme/recipes";
import type { ButtonHTMLAttributes } from "react";

export function Button({
  intent,
  block,
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { intent?: ButtonIntent; block?: boolean }) {
  const b = button({ intent, block });
  return (
    <button
      className={cn(b.root(), b.label(), "min-h-11 whitespace-nowrap", className)}
      {...props}
    />
  );
}
