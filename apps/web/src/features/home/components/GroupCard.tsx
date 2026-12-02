import { balanceWord, type OverviewGroup } from "@tsepi/core";
import { Trans, useT } from "@tsepi/i18n";
import { swatchAt } from "@tsepi/theme";
import { cn } from "@tsepi/theme/recipes";
import { Ellipsis } from "lucide-react";
import { useRef, useState } from "react";
import { CategoryBar } from "#shared/components/CategoryBar";
import { DeleteGroupDialog } from "#shared/components/DeleteGroupDialog";
import { Glass } from "#shared/components/Glass";
import { Money } from "#shared/components/Money";
import { Tile } from "#shared/components/Tile";
import { useDismissDetails } from "#shared/hooks/useDismissDetails";
import { href } from "#shared/utils/routes";
import { amountTone } from "../utils/amountTone";

export function GroupCard({ group: g }: { group: OverviewGroup }) {
  const t = useT();
  return (
    <div className="relative flex flex-1">
      <a href={href.group(g.id)} className="flex flex-1 rounded-xl">
        <Glass className="flex-1 gap-4.5 p-5 hover:bg-glass-strong">
          <div className="flex items-center justify-between gap-3 pr-12">
            <Tile color={swatchAt(g.swatchIndex)}>{g.initials}</Tile>
            {g.myBalanceCents === null ? (
              <span className="text-sm font-semibold text-primary">{t("home.pickWhoYouAre")}</span>
            ) : (
              <span className={cn("flex flex-col items-end", amountTone(g.myBalanceCents))}>
                <Money
                  cents={g.myBalanceCents}
                  currency={g.currency}
                  signed
                  className="text-md font-bold"
                />
                <span className="text-xs font-medium">
                  {t(`balance.${balanceWord(g.myBalanceCents, true)}`)}
                </span>
              </span>
            )}
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-md font-semibold">{g.name}</span>
            <span className="text-sm text-fg-muted">
              {t("group.memberCount", { count: g.memberCount })} ·{" "}
              <Trans
                i18nKey="home.spent"
                components={{ amount: <Money cents={g.totalCents} currency={g.currency} /> }}
              />
            </span>
          </div>
          <CategoryBar
            parts={g.categories.map((c) => ({
              key: c.category,
              cents: c.totalCents,
              color: swatchAt(c.swatchIndex),
            }))}
          />
        </Glass>
      </a>
      <CardMenu groupId={g.id} groupName={g.name} />
    </div>
  );
}

function CardMenu({ groupId, groupName }: { groupId: string; groupName: string }) {
  const ref = useRef<HTMLDetailsElement>(null);
  const [deleting, setDeleting] = useState(false);
  const t = useT();
  useDismissDetails(ref);

  return (
    <>
      <details ref={ref} className="absolute top-[18px] right-4">
        <summary
          aria-label={t("home.groupOptions", { name: groupName })}
          className="flex size-11 cursor-pointer list-none items-center justify-center rounded-full text-fg-muted hover:bg-glass hover:text-fg [&::-webkit-details-marker]:hidden"
        >
          <Ellipsis size={20} strokeWidth={2.4} aria-hidden="true" />
        </summary>
        <Glass
          strong
          radius="lg"
          className="absolute top-12 right-0 z-10 w-52 p-2 no-backdrop:bg-surface"
        >
          <button
            type="button"
            aria-haspopup="dialog"
            className="flex min-h-11 items-center rounded-md px-3 text-left text-sm font-semibold text-danger hover:bg-glass"
            onClick={() => {
              if (ref.current) ref.current.open = false;
              setDeleting(true);
            }}
          >
            {t("group.deleteGroup")}
          </button>
        </Glass>
      </details>
      <DeleteGroupDialog groupId={groupId} open={deleting} onClose={() => setDeleting(false)} />
    </>
  );
}
