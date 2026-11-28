import { categoryInitials, type Expense, type Id } from "@fairshare/core";
import { cn } from "@fairshare/theme/recipes";
import { ArrowLeftRight, Receipt } from "lucide-react";
import { IconButton } from "../../shared/components/IconButton";
import { Money } from "../../shared/components/Money";
import { Tile } from "../../shared/components/Tile";

export function ExpenseRow({
  expense: e,
  first,
  currency,
  who,
  color,
  onDelete,
}: {
  expense: Expense;
  first: boolean;
  currency: string;
  who: (id: Id, subject?: boolean) => string;
  color?: string;
  onDelete: () => void;
}) {
  const settlement = e.kind === "settlement";
  const to = e.splitAmong[0] ?? "";
  const n = e.splitAmong.length;
  return (
    <li className={cn("flex items-center gap-3 py-3", !first && "border-t border-glass-divider")}>
      {settlement ? (
        <Tile className="bg-positive-soft text-positive">
          <ArrowLeftRight size={18} strokeWidth={2.6} />
        </Tile>
      ) : e.category ? (
        <Tile color={color}>{categoryInitials(e.category)}</Tile>
      ) : (
        <Tile className="border border-glass-border bg-glass text-fg">
          <Receipt size={18} strokeWidth={2.4} />
        </Tile>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-md font-semibold">
          {settlement ? `${who(e.paidBy)} paid ${who(to, false)}` : e.description}
        </span>
        <span className="truncate text-xs text-fg-muted">
          {settlement ? "Settlement" : `${who(e.paidBy)} paid · split ${n}`}
          {e.category && ` · ${e.category}`}
        </span>
      </div>
      <Money cents={e.amountCents} currency={currency} className="text-md font-bold" />
      <IconButton
        aria-label={settlement ? "Delete settlement" : `Delete ${e.description}`}
        onClick={onDelete}
      />
    </li>
  );
}
