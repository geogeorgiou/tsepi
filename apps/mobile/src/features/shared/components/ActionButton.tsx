import { actionButton } from "@fairshare/theme/recipes";
import type { LucideIcon } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { usePalette } from "../hooks/usePalette";
import { Glass } from "./Glass";

/** Round glass quick action with a label underneath. Icon: Lucide, stroke 2.6. */
export function ActionButton({
  icon: Icon,
  label,
  onPress,
  intent,
  disabled,
}: {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
  intent?: "default" | "primary";
  disabled?: boolean;
}) {
  const a = actionButton({ intent });
  const palette = usePalette();
  const icon = (
    <Icon
      size={22}
      strokeWidth={2.6}
      color={intent === "primary" ? palette.onPrimary : palette.fg}
    />
  );
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      disabled={disabled}
      className={a.root()}
    >
      {intent === "primary" ? (
        <View className={a.circle()}>{icon}</View>
      ) : (
        <Glass radius="full" className={a.circle()}>
          {icon}
        </Glass>
      )}
      <Text className={a.label()}>{label}</Text>
    </Pressable>
  );
}
