import { cn, navItem } from "@fairshare/theme/recipes";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export function NavLink({
  href,
  active,
  icon: Icon,
  lead,
  label,
}: {
  href: string;
  active?: boolean;
  icon?: LucideIcon;
  lead?: ReactNode;
  label: string;
}) {
  const n = navItem({ active });
  return (
    <a
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        n.root(),
        n.label(),
        "shrink-0 justify-start rounded-[14px] text-md",
        !active && "hover:bg-glass",
      )}
    >
      {Icon ? <Icon size={20} strokeWidth={2.4} aria-hidden="true" /> : lead}
      <span className="truncate">{label}</span>
    </a>
  );
}
