/** The Activity and Settle up tabs: thin renderers over the cross-group overview. */
import { useFairshare, useOverview } from "@fairshare/core/react";
import { cn, text } from "@fairshare/theme/recipes";
import type { ReactNode } from "react";
import { ScrollView, Text, View } from "react-native";
import { ActivityRow, TransferRow } from "./rows";
import { Glass, H1, Money, Muted, useFloatingBar } from "./ui";

function TabPage({ title, children }: { title: string; children: ReactNode }) {
  const { contentPadding } = useFloatingBar();
  return (
    <ScrollView
      contentContainerClassName="gap-4 px-5 pt-4"
      contentContainerStyle={{ paddingBottom: contentPadding }}
    >
      <View className="min-h-11 justify-center">
        <H1>{title}</H1>
      </View>
      {children}
    </ScrollView>
  );
}

export function ActivityScreen({ onOpen }: { onOpen: (groupId: string) => void }) {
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

/** Every transfer involving me, across the groups that know who I am. */
export function SettleScreen() {
  const { state, dispatch } = useFairshare();
  const { toSettle, groups } = useOverview();
  const unknown = groups.filter((g) => g.myBalanceCents === null).length;

  return (
    <TabPage title="Settle up">
      {toSettle.length === 0 ? (
        <Muted>You're all square in every group.</Muted>
      ) : (
        <Glass className="px-4 py-1.5">
          {toSettle.map((t, i) => {
            const me = state.groups.find((g) => g.id === t.groupId)?.meId;
            if (!me) return null;
            const youPay = t.direction === "you-pay";
            const phrase = youPay
              ? `You pay ${t.counterpartyName}`
              : `${t.counterpartyName} pays you`;
            return (
              <TransferRow
                key={`${t.groupId}-${t.counterpartyId}-${t.direction}`}
                first={i === 0}
                avatar={t.counterpartyName}
                label={phrase}
                caption={t.groupName}
                title={
                  <>
                    {phrase}{" "}
                    <Money
                      cents={t.amountCents}
                      currency={t.currency}
                      className={cn("font-bold", youPay ? "text-negative" : "text-positive")}
                    />
                  </>
                }
                onMarkPaid={() =>
                  dispatch({
                    type: "recordSettlement",
                    groupId: t.groupId,
                    from: youPay ? me : t.counterpartyId,
                    to: youPay ? t.counterpartyId : me,
                    amountCents: t.amountCents,
                  })
                }
              />
            );
          })}
        </Glass>
      )}
      {unknown > 0 && (
        <Text className={text({ variant: "caption" })}>
          {unknown} group{unknown === 1 ? " doesn't" : "s don't"} know who you are yet, so{" "}
          {unknown === 1 ? "it's" : "they're"} left out. Open {unknown === 1 ? "it" : "them"} to
          pick yourself.
        </Text>
      )}
    </TabPage>
  );
}
