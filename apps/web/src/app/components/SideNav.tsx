import { cn } from "@fairshare/theme/recipes";
import type { ReactNode } from "react";
import { Glass } from "../../features/shared/components/Glass";

/**
 * Glass side navigation, `flex: 1 1 220px` up to 260px, for the `flex-wrap` shell in App. Below
 * 840px it spans the full width above the content and its items run in a scrolling row.
 */
export function SideNav({ children }: { children: ReactNode }) {
  return (
    <Glass
      as="nav"
      aria-label="Main"
      className={cn(
        "max-w-[260px] flex-[1_1_220px] gap-1.5 rounded-[28px] px-3.5 py-5",
        "max-[839px]:max-w-none max-[839px]:basis-full max-[839px]:flex-row max-[839px]:items-center max-[839px]:overflow-x-auto max-[839px]:px-2 max-[839px]:py-2",
      )}
    >
      {children}
    </Glass>
  );
}
