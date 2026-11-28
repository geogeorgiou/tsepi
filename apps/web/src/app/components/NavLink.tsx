import { cn, navItem } from "@fairshare/theme/recipes";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

/** A side nav link, 44px tall, white icon stroke 2.4; the active one sits on the green pill. */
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
  /** Shown instead of an icon, e.g. a group's tile. */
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
