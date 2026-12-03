import type { ReactNode } from "react";
import { useT } from "@tsepi/i18n";
import { Avatar } from "./Avatar";
import { Button } from "./Button";

export function TransferRow({
  avatar,
  phrase,
  caption,
  amount,
  label,
  onMarkPaid,
}: {
  avatar: string;
  phrase: string;
  caption?: string;
  amount: ReactNode;
  label: string;
  onMarkPaid: () => void;
}) {
  const t = useT();
  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-glass-divider py-3 first:border-t-0">
      <Avatar name={avatar} size={36} />
      {caption ? (
        <span className="flex min-w-32 flex-1 flex-col">
          <span className="text-md font-semibold">{phrase}</span>
          <span className="truncate text-sm text-fg-muted">{caption}</span>
        </span>
      ) : (
        <span className="min-w-32 flex-1 text-md font-semibold">{phrase}</span>
      )}
      {amount}
      <Button
        className="ml-auto rounded-full border-primary/40 bg-transparent px-4 text-sm text-primary hover:bg-nav-active"
        aria-label={label}
        onClick={onMarkPaid}
      >
        {t("settlement.markPaid")}
      </Button>
    </li>
  );
}
