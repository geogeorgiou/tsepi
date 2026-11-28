import { useOverview } from "@fairshare/core/react";
import { ActivityRow } from "#shared/components/ActivityRow";
import { Glass } from "#shared/components/Glass";
import { Muted } from "#shared/components/Muted";
import { TabPage } from "#shared/components/TabPage";

export interface ActivityPageProps {
  onOpen: (groupId: string) => void;
}

export function ActivityPage({ onOpen }: ActivityPageProps) {
  const { activity } = useOverview({ activityLimit: Infinity });
  return (
    <TabPage title="Activity">
      {activity.length === 0 ? (
        <Muted>Nothing yet. Expenses and settlements from every group show up here.</Muted>
      ) : (
        <Glass className="px-4 py-1.5">
          {activity.map((a, i) => (
            <ActivityRow key={a.id} item={a} first={i === 0} onPress={() => onOpen(a.groupId)} />
          ))}
        </Glass>
      )}
    </TabPage>
  );
}
