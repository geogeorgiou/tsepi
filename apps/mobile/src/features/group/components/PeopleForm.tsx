import { canRemoveMember, type Group } from "@tsepi/core";
import { useMemberForm, useTsepiActions } from "@tsepi/core/react";
import { useT } from "@tsepi/i18n";
import { row, text } from "@tsepi/theme/recipes";
import { X } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { Avatar } from "#shared/components/Avatar";
import { Button } from "#shared/components/Button";
import { Input } from "#shared/components/Input";
import { useFormErrorText } from "#shared/hooks/useFormErrorText";
import { usePalette } from "#shared/hooks/usePalette";

export function PeopleForm({ group }: { group: Group }) {
  const { removeMember, setMe } = useTsepiActions();
  const palette = usePalette();
  const t = useT();
  const f = useMemberForm(group);
  const error = useFormErrorText()(f.error);
  const groupId = group.id;

  return (
    <View className="gap-1">
      {group.members.map((m) => (
        <View key={m.id} className="min-h-11 flex-row items-center gap-2">
          <Avatar name={m.name} className="size-8" />
          <Text className={text({ class: "flex-1" })}>{m.name}</Text>
          {m.id === group.meId ? (
            <Text className="px-2 text-sm font-semibold text-primary">{t("common.you")}</Text>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("member.isMe", { name: m.name })}
              onPress={() => setMe(groupId, m.id)}
              className="min-h-11 justify-center px-2"
            >
              <Text className="text-sm font-semibold text-primary">{t("member.thatsMe")}</Text>
            </Pressable>
          )}
          {canRemoveMember(group, m.id) && (
            <Pressable
              onPress={() => removeMember(groupId, m.id)}
              accessibilityRole="button"
              accessibilityLabel={t("member.remove", { name: m.name })}
              className="size-11 items-center justify-center"
            >
              <X size={18} strokeWidth={2.4} color={palette.fgMuted} />
            </Pressable>
          )}
        </View>
      ))}
      <View className={row({ class: "mt-2" })}>
        <Input
          className="w-auto min-w-0 flex-1"
          value={f.fields.name}
          onChangeText={f.set.setName}
          placeholder={t("member.namePlaceholder")}
          accessibilityLabel={t("member.nameLabel")}
          autoCapitalize="words"
        />
        <Button title={t("common.add")} disabled={!f.canSubmit} onPress={f.submit} />
      </View>
      {error && <Text className="text-xs text-danger">{error}</Text>}
    </View>
  );
}
