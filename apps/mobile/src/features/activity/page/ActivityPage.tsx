import { useOverview } from "@tsepi/core/react";
import { useT } from "@tsepi/i18n";
import { ActivityRow } from "#shared/components/ActivityRow";
import { Muted } from "#shared/components/Muted";
import { ListSurface } from "#shared/components/ListSurface";
import { TabList } from "#shared/components/TabList";

export interface ActivityPageProps {
  onOpen: (groupId: string) => void;
}

export function ActivityPage({ onOpen }: ActivityPageProps) {
  const { activity } = useOverview({ activityLimit: Infinity });
  const t = useT();
  return (
    <TabList
      title={t("activity.title")}
      data={activity}
      keyExtractor={(a) => a.id}
      renderItem={({ item, index }) => (
        <ListSurface index={index} count={activity.length}>
          <ActivityRow item={item} first={index === 0} onPress={() => onOpen(item.groupId)} />
        </ListSurface>
      )}
      ListEmptyComponent={<Muted>{t("activity.empty")}</Muted>}
    />
  );
}
