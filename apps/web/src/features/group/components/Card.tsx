import { cn } from "@fairshare/theme/recipes";
import type { ReactNode } from "react";
import { Glass } from "../../shared/components/Glass";

export function Card({
  id,
  title,
  aside,
  children,
  className,
}: {
  id?: string;
  title: string;
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Glass
      as="section"
      id={id}
      aria-labelledby={id && `${id}-heading`}
      className={cn("gap-3 p-4", className)}
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2 id={id && `${id}-heading`} tabIndex={-1} className="text-md font-bold">
          {title}
        </h2>
        {aside && <span className="text-xs text-fg-muted">{aside}</span>}
      </div>
      {children}
    </Glass>
  );
}
