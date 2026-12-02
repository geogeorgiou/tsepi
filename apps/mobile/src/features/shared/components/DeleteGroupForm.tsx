import { formatMoney, groupDeletionSummary } from "@tsepi/core";
import { useTsepi, useTsepiActions } from "@tsepi/core/react";
import { useDeleteGroupBody, useT } from "@tsepi/i18n";
import { cn, text } from "@tsepi/theme/recipes";
import { Check, TriangleAlert } from "lucide-react-native";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { usePalette } from "../hooks/usePalette";
import { Button } from "./Button";
import { Input } from "./Input";

export function DeleteGroupForm({
  groupId,
  onCancel,
  onDeleted,
}: {
  groupId: string;
  onCancel: () => void;
  onDeleted: () => void;
}) {
  const group = useTsepi((s) => s.groups.find((g) => g.id === groupId));
  const { deleteGroup } = useTsepiActions();
  const palette = usePalette();
  const t = useT();
  const body = useDeleteGroupBody();
  const [acknowledged, setAcknowledged] = useState(false);
  const [typed, setTyped] = useState("");

  if (!group) return null;

  const summary = groupDeletionSummary(group);
  const unsettled = summary.unsettledCents > 0;
  const canDelete = acknowledged && (!unsettled || typed.trim() === group.name.trim());

  return (
    <View className="gap-4">
      <View className="size-12 items-center justify-center rounded-full border border-danger-border bg-danger-soft">
        <TriangleAlert size={24} strokeWidth={2.4} color={palette.danger} />
      </View>
      <View className="gap-2">
        <Text className={text({ variant: "muted" })}>{body(summary)}</Text>
        <Text className={text({ variant: "muted" })}>{t("group.deleteDialog.square")}</Text>
      </View>

      {unsettled && (
        <View
          accessibilityRole="alert"
          className="rounded-md border border-danger-border bg-danger-soft px-3.5 py-2.5"
        >
          <Text className="text-sm font-semibold text-danger">
            {t("group.deleteDialog.unsettled", {
              amount: formatMoney(summary.unsettledCents, group.currency),
            })}
          </Text>
        </View>
      )}

      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: acknowledged }}
        onPress={() => setAcknowledged((v) => !v)}
        className="min-h-11 flex-row items-start gap-3 active:opacity-80"
      >
        <View
          className={cn(
            "mt-0.5 size-5 items-center justify-center rounded border",
            acknowledged ? "border-danger bg-danger" : "border-border bg-surface",
          )}
        >
          {acknowledged && <Check size={14} strokeWidth={3} color={palette.onDanger} />}
        </View>
        <Text className="flex-1 text-sm font-medium text-fg">
          {t("group.deleteDialog.acknowledge")}
        </Text>
      </Pressable>

      {unsettled && (
        <View className="gap-1.5">
          <Text className="text-sm font-medium text-fg">
            {t("group.deleteDialog.typeName", { name: group.name })}
          </Text>
          <Input
            accessibilityLabel={t("group.deleteDialog.typeName", { name: group.name })}
            value={typed}
            onChangeText={setTyped}
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>
      )}

      <View className="gap-2.5">
        <Button title={t("group.deleteDialog.keep")} onPress={onCancel} />
        <Button
          title={t("group.deleteDialog.confirm")}
          intent="destructive"
          disabled={!canDelete}
          onPress={() => {
            onDeleted();
            deleteGroup(group.id);
          }}
        />
      </View>
    </View>
  );
}
