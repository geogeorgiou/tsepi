import type { Group } from "@tsepi/core";
import { useTsepiActions } from "@tsepi/core/react";
import { useT } from "@tsepi/i18n";
import { row } from "@tsepi/theme/recipes";
import { View } from "react-native";
import { Card } from "#shared/components/Card";
import { Chip } from "#shared/components/Chip";
import { H2 } from "#shared/components/H2";
import { Muted } from "#shared/components/Muted";

export function MeForm({ group }: { group: Group }) {
  const { setMe } = useTsepiActions();
  const t = useT();
  return (
    <Card>
      <H2>{t("group.whoAreYou.title")}</H2>
      <Muted>{t("group.whoAreYou.body")}</Muted>
      <View className={row({ wrap: true })}>
        {group.members.map((m) => (
          <Chip key={m.id} label={m.name} onPress={() => setMe(group.id, m.id)} />
        ))}
      </View>
    </Card>
  );
}
