import type { Group } from "@tsepi/core";
import { useTsepiActions } from "@tsepi/core/react";
import { useT } from "@tsepi/i18n";
import { text } from "@tsepi/theme/recipes";
import { Tags, Trash2, Users } from "lucide-react-native";
import { Pressable, Switch, Text, View } from "react-native";
import { Muted } from "#shared/components/Muted";
import { usePalette } from "#shared/hooks/usePalette";

export function GroupOptionsForm({
  group,
  onPeople,
  onDelete,
}: {
  group: Group;
  onPeople: () => void;
  onDelete: () => void;
}) {
  const { setTrackCategories } = useTsepiActions();
  const palette = usePalette();
  const t = useT();
  return (
    <View>
      <Pressable
        accessibilityRole="button"
        onPress={onPeople}
        className="min-h-14 flex-row items-center gap-3 active:opacity-80"
      >
        <Users size={20} strokeWidth={2.4} color={palette.fg} />
        <Text className={text({ variant: "strong", class: "flex-1" })}>{t("group.people")}</Text>
        <Muted>{group.members.length}</Muted>
      </Pressable>
      <View className="min-h-14 flex-row items-center gap-3 border-t border-glass-divider">
        <Tags size={20} strokeWidth={2.4} color={palette.fg} />
        <Text className={text({ variant: "strong", class: "flex-1" })}>
          {t("group.trackCategories")}
        </Text>
        <View className="h-14 justify-center">
          <Switch
            accessibilityLabel={t("group.trackCategories")}
            value={group.trackCategories}
            onValueChange={(enabled) => setTrackCategories(group.id, enabled)}
            trackColorOnClassName="accent-primary"
            trackColorOffClassName="accent-border"
          />
        </View>
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={onDelete}
        className="min-h-14 flex-row items-center gap-3 border-t border-glass-divider active:opacity-80"
      >
        <Trash2 size={20} strokeWidth={2.4} color={palette.danger} />
        <Text className="flex-1 text-md font-semibold text-danger">{t("group.deleteGroup")}</Text>
      </Pressable>
    </View>
  );
}
