import type { Group } from "@tsepi/core";
import { useTsepiActions } from "@tsepi/core/react";
import { useT } from "@tsepi/i18n";
import { row, text } from "@tsepi/theme/recipes";
import { Chip } from "#shared/components/Chip";
import { Glass } from "#shared/components/Glass";

export function MeForm({ group }: { group: Group }) {
  const { setMe } = useTsepiActions();
  const t = useT();
  return (
    <Glass as="section" className="gap-2 p-4">
      <h2 className="text-md font-bold">{t("group.whoAreYou.title")}</h2>
      <p className={text({ variant: "muted" })}>{t("group.whoAreYou.body")}</p>
      <div className={row({ wrap: true })}>
        {group.members.map((m) => (
          <Chip key={m.id} label={m.name} onClick={() => setMe(group.id, m.id)} />
        ))}
      </div>
    </Glass>
  );
}
