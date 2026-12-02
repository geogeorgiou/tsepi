import { avatarStack, type Member } from "@tsepi/core";
import { useT } from "@tsepi/i18n";
import { cn } from "@tsepi/theme/recipes";
import { Text, View } from "react-native";
import { Avatar } from "#shared/components/Avatar";

export function AvatarStack({ members }: { members: Member[] }) {
  const t = useT();
  const { shown, hiddenCount } = avatarStack(members);
  return (
    <View
      className="relative flex-row"
      accessible
      accessibilityLabel={t("group.memberCount", { count: members.length })}
    >
      {shown.map((m, i) => (
        <Avatar
          key={m.id}
          name={m.name}
          className={cn("size-8 border-2 border-canvas", i > 0 && "-ml-2.5")}
        />
      ))}
      {hiddenCount > 0 && (
        <View className="absolute -top-1.5 -right-1.5 h-5 min-w-5 items-center justify-center rounded-full border-2 border-canvas bg-primary px-1">
          <Text className="text-[10px] font-bold text-on-primary">+{hiddenCount}</Text>
        </View>
      )}
    </View>
  );
}
