import { button, type ButtonIntent } from "@fairshare/theme/recipes";
import { Pressable, Text } from "react-native";

export function Button({
  title,
  onPress,
  intent = "default",
  disabled,
}: {
  title: string;
  onPress: () => void;
  intent?: ButtonIntent;
  disabled?: boolean;
}) {
  const b = button({ intent });
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      className={b.root({ class: "min-h-11" })}
    >
      <Text className={b.label()}>{title}</Text>
    </Pressable>
  );
}
