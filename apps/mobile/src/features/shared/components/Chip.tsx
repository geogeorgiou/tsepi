import { chip } from "@fairshare/theme/recipes";
import { Pressable, Text } from "react-native";

export function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
}) {
  const c = chip({ selected });
  return (
    <Pressable
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityState={{ selected: !!selected }}
      onPress={onPress}
      disabled={!onPress}
      className={c.root({ class: "min-h-11 justify-center" })}
    >
      <Text className={c.label()}>
        {selected ? "✓ " : ""}
        {label}
      </Text>
    </Pressable>
  );
}
