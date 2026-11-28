import { cn } from "@fairshare/theme/recipes";

/** One segmented bar of spending by category. Decorative: pair it with a legend or totals. */
export function CategoryBar({
  parts,
  className,
}: {
  parts: { key: string; cents: number; color: string }[];
  className?: string;
}) {
  return (
    <div aria-hidden="true" className={cn("flex h-1.5 gap-0.75", className)}>
      {parts.length === 0 ? (
        <div className="flex-1 rounded-full bg-fg/10" />
      ) : (
        parts.map((p) => (
          <div
            key={p.key}
            className="rounded-full"
            style={{ flex: p.cents, background: p.color }}
          />
        ))
      )}
    </div>
  );
}
