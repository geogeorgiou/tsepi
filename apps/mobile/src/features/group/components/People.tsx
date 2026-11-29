import { canRemoveMember, type Group } from "@fairshare/core";
import { useFairshareActions } from "@fairshare/core/react";
import { row, text } from "@fairshare/theme/recipes";
import { X } from "lucide-react-native";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Avatar } from "#shared/components/Avatar";
import { Button } from "#shared/components/Button";
import { Input } from "#shared/components/Input";
import { usePalette } from "#shared/hooks/usePalette";

export function People({ group }: { group: Group }) {
  const { addMember, removeMember, setMe } = useFairshareActions();
  const palette = usePalette();
  const [newMember, setNewMember] = useState("");
  const groupId = group.id;

  return (
    <View className="gap-1">
      {group.members.map((m) => (
        <View key={m.id} className="min-h-11 flex-row items-center gap-2">
          <Avatar name={m.name} className="size-8" />
          <Text className={text({ class: "flex-1" })}>{m.name}</Text>
          {m.id === group.meId ? (
            <Text className="px-2 text-sm font-semibold text-primary">You</Text>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${m.name} is me`}
              onPress={() => setMe(groupId, m.id)}
              className="min-h-11 justify-center px-2"
            >
              <Text className="text-sm font-semibold text-primary">That's me</Text>
            </Pressable>
          )}
          {canRemoveMember(group, m.id) && (
            <Pressable
              onPress={() => removeMember(groupId, m.id)}
              accessibilityRole="button"
              accessibilityLabel={`Remove ${m.name}`}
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
          value={newMember}
          onChangeText={setNewMember}
          placeholder="Add person"
          autoCapitalize="words"
        />
        <Button
          title="Add"
          disabled={!newMember.trim()}
          onPress={() => {
            addMember(groupId, newMember);
            setNewMember("");
          }}
        />
      </View>
    </View>
  );
}
