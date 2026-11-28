import { useFairshare, useOverview } from "@fairshare/core/react";
import { cn, text } from "@fairshare/theme/recipes";
import { Text } from "react-native";
import { Glass } from "#shared/components/Glass";
import { Money } from "#shared/components/Money";
import { Muted } from "#shared/components/Muted";
import { TabPage } from "#shared/components/TabPage";
import { TransferRow } from "#shared/components/TransferRow";

/** Every transfer involving me, across the groups that know who I am. */
export function SettleUpPage() {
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
