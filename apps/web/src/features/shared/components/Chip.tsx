import { chip, cn } from "@fairshare/theme/recipes";

export function Chip({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected?: boolean;
  onClick?: () => void;
}) {
  const c = chip({ selected });
  const content = (
    <>
      {selected ? "✓ " : ""}
      {label}
    </>
  );
  return onClick ? (
    <button
      type="button"
      className={cn(c.root(), c.label(), "min-h-11 min-w-11")}
      aria-pressed={selected}
      onClick={onClick}
    >
      {content}
    </button>
  ) : (
    <span className={cn(c.root(), c.label())}>{content}</span>
  );
}
