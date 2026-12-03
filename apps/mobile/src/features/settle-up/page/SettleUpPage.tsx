import { useOverview } from "@tsepi/core/react";
import { useT } from "@tsepi/i18n";
import { text } from "@tsepi/theme/recipes";
import { Text } from "react-native";
import { Glass } from "#shared/components/Glass";
import { Muted } from "#shared/components/Muted";
import { TabPage } from "#shared/components/TabPage";
import { SettleUpForm } from "#shared/components/SettleUpForm";

export function SettleUpPage() {
  const { toSettle, groups } = useOverview();
  const t = useT();
  const unknown = groups.filter((g) => g.myBalanceCents === null).length;

  return (
    <TabPage title={t("settleUp.title")}>
      {toSettle.length === 0 ? (
        <Muted>{t("settleUp.allSquare")}</Muted>
      ) : (
        <Glass className="px-4 py-1.5">
          <SettleUpForm
            transfers={toSettle.map((tr) => ({
              groupId: tr.groupId,
              from: tr.fromId,
              to: tr.toId,
              amountCents: tr.amountCents,
              caption: tr.groupName,
            }))}
          />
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
