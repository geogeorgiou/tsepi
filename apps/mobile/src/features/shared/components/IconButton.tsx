import type { LucideIcon } from "lucide-react-native";
import { Pressable } from "react-native";
import { usePalette } from "../hooks/usePalette";
import { Glass } from "./Glass";

/** 44px glass circle holding one icon. Icon-only, so `label` is its accessibility label. */
export function IconButton({
  icon: Icon,
  label,
  onPress,
}: {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
}) {
  const palette = usePalette();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="active:opacity-80"
    >
      <Glass radius="full" className="size-11 items-center justify-center">
        <Icon size={20} strokeWidth={2.4} color={palette.fg} />
      </Glass>
    </Pressable>
  );
}
