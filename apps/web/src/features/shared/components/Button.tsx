import { button, cn, type ButtonIntent } from "@tsepi/theme/recipes";
import type { ComponentProps } from "react";

export function Button({
  intent,
  block,
  className,
  ...props
}: ComponentProps<"button"> & { intent?: ButtonIntent; block?: boolean }) {
  const b = button({ intent, block });
  return (
    <button
      className={cn(b.root(), b.label(), "min-h-11 whitespace-nowrap", className)}
      {...props}
    />
  );
}
