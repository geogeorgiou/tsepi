import { useTsepi, useTsepiActions, useOverview } from "@tsepi/core/react";
import { useT, useTransferText } from "@tsepi/i18n";
import { cn, text } from "@tsepi/theme/recipes";
import { Text } from "react-native";
import { Glass } from "#shared/components/Glass";
import { Money } from "#shared/components/Money";
import { Muted } from "#shared/components/Muted";
import { TabPage } from "#shared/components/TabPage";
import { TransferRow } from "#shared/components/TransferRow";

export function SettleUpPage() {
  const allGroups = useTsepi((s) => s.groups);
  const { recordSettlement } = useTsepiActions();
  const { toSettle, groups } = useOverview();
  const t = useT();
  const transfer = useTransferText();
  const unknown = groups.filter((g) => g.myBalanceCents === null).length;

  return (
    <TabPage title={t("settleUp.title")}>
      {toSettle.length === 0 ? (
        <Muted>{t("settleUp.allSquare")}</Muted>
      ) : (
        <Glass className="px-4 py-1.5">
          {toSettle.map((tr, i) => {
            const me = allGroups.find((g) => g.id === tr.groupId)?.meId;
            if (!me) return null;
            const youPay = tr.direction === "you-pay";
            const phrase = youPay
              ? transfer("pays", null, tr.counterpartyName)
              : transfer("pays", tr.counterpartyName, null);
            return (
              <TransferRow
                key={`${tr.groupId}-${tr.counterpartyId}-${tr.direction}`}
                first={i === 0}
                avatar={tr.counterpartyName}
                label={phrase}
                caption={tr.groupName}
                title={
                  <>
                    {phrase}{" "}
                    <Money
                      cents={tr.amountCents}
                      currency={tr.currency}
                      className={cn("font-bold", youPay ? "text-negative" : "text-positive")}
                    />
                  </>
                }
                onMarkPaid={() =>
                  recordSettlement(tr.groupId, {
                    from: youPay ? me : tr.counterpartyId,
                    to: youPay ? tr.counterpartyId : me,
                    amountCents: tr.amountCents,
                  })
                }
              />
            );
          })}
        </Glass>
      )}
      {unknown > 0 && (
        <Text className={text({ variant: "caption" })}>
          {t("settleUp.unknown", { count: unknown })}
        </Text>
      )}
    </TabPage>
  );
}
