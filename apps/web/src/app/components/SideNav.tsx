import { useT } from "@tsepi/i18n";
import { cn } from "@tsepi/theme/recipes";
import type { ReactNode } from "react";
import { Glass } from "#shared/components/Glass";

export function SideNav({ children }: { children: ReactNode }) {
  const t = useT();
  return (
    <Glass
      as="nav"
      aria-label={t("nav.main")}
      className={cn(
        "max-w-[260px] flex-[1_1_220px] gap-1.5 rounded-[28px] px-3.5 py-5",
        "max-[839px]:max-w-none max-[839px]:basis-full max-[839px]:flex-row max-[839px]:items-center max-[839px]:overflow-x-auto max-[839px]:px-2 max-[839px]:py-2",
      )}
    >
      {children}
    </Glass>
  );
}
