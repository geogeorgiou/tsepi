import { useOverview } from "@tsepi/core/react";
import { View } from "react-native";
import { ActivityRow } from "#shared/components/ActivityRow";
import { Muted } from "#shared/components/Muted";
import { TabList } from "#shared/components/TabList";
import { listSurface } from "#shared/utils/listSurface";

export interface ActivityPageProps {
  onOpen: (groupId: string) => void;
}

export function ActivityPage({ onOpen }: ActivityPageProps) {
  const { activity } = useOverview({ activityLimit: Infinity });
  return (
    <TabList
      title="Activity"
      data={activity}
      keyExtractor={(a) => a.id}
      renderItem={({ item, index }) => (
        <View className={listSurface(index, activity.length)}>
          <ActivityRow item={item} first={index === 0} onPress={() => onOpen(item.groupId)} />
        </View>
      )}
      ListEmptyComponent={
        <Muted>Nothing yet. Expenses and settlements from every group show up here.</Muted>
      }
    />
  );
}
