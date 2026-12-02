import { deletionStats, formatMoney, groupDeletionSummary, groupTile } from "@tsepi/core";
import { useTsepi, useTsepiActions } from "@tsepi/core/react";
import { useT } from "@tsepi/i18n";
import { swatchAt } from "@tsepi/theme";
import { cn, text } from "@tsepi/theme/recipes";
import { Check, Trash2 } from "lucide-react-native";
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
  const [acknowledged, setAcknowledged] = useState(false);
  const [typed, setTyped] = useState("");

  if (!group) return null;

  const summary = groupDeletionSummary(group);
  const tile = groupTile(group);
  const unsettled = summary.unsettledCents > 0;
  const canDelete = acknowledged && (!unsettled || typed.trim() === group.name.trim());
  const stats = deletionStats(summary).map((s) => ({
    count: s.count,
    label: t(`group.deleteDialog.stat.${s.kind}`, { count: s.count }),
  }));

  return (
    <View className="gap-5">
      <View className="mt-0.5 max-w-full flex-row items-center gap-2 self-center rounded-full border border-glass-border bg-glass py-1.5 pr-3 pl-1.5">
        <View
          className="size-6.5 items-center justify-center rounded-md"
          style={{ backgroundColor: swatchAt(tile.swatchIndex) }}
        >
          <Text className="text-[10px] font-bold text-on-swatch">{tile.initials}</Text>
        </View>
        <Text className="shrink text-md font-semibold text-fg" numberOfLines={1}>
          {group.name}
        </Text>
      </View>

      <View className="gap-3">
        <View className="flex-row rounded-lg border border-glass-divider bg-glass">
          {stats.map((s, i) => (
            <View
              key={s.label}
              accessible
              accessibilityLabel={`${s.count} ${s.label}`}
              className={cn("flex-1 items-center py-3", i > 0 && "border-l border-glass-divider")}
            >
              <Text className="text-xl font-extrabold text-fg">{s.count}</Text>
              <Text className="text-sm text-fg-muted">{s.label}</Text>
            </View>
          ))}
        </View>
        <Text className={text({ variant: "muted", class: "text-center" })}>
          {t("group.deleteDialog.note")}
        </Text>
      </View>

      {unsettled && (
        <View
          accessibilityRole="alert"
          className="rounded-lg border border-danger-border bg-danger-soft px-3.5 py-2.5"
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
        className={cn(
          "min-h-14 flex-row items-center gap-3 rounded-lg border px-4 py-3.5 active:opacity-80",
          acknowledged ? "border-danger-border bg-danger-soft" : "border-glass-border bg-glass",
        )}
      >
        <View
          className={cn(
            "size-6 items-center justify-center rounded-[7px] border-2",
            acknowledged ? "border-danger bg-danger" : "border-fg-muted",
          )}
        >
          {acknowledged && <Check size={16} strokeWidth={3.2} color={palette.onDanger} />}
        </View>
        <Text className="flex-1 text-md font-medium text-fg">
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

      <View className="gap-1.5">
        <Button
          title={t("group.deleteDialog.confirm")}
          intent="destructive"
          block
          icon={Trash2}
          disabled={!canDelete}
          className="min-h-13.5 rounded-lg"
          labelClassName="text-[17px] font-bold"
          onPress={() => {
            onDeleted();
            deleteGroup(group.id);
          }}
        />
        <Button
          title={t("group.deleteDialog.keep")}
          intent="ghost"
          block
          className="min-h-12"
          onPress={onCancel}
        />
      </View>
    </View>
  );
}
