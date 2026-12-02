import type { Palette } from "@tsepi/theme";
import { button, type ButtonIntent } from "@tsepi/theme/recipes";
import type { LucideIcon } from "lucide-react-native";
import { Pressable, Text } from "react-native";
import { usePalette } from "../hooks/usePalette";

const iconColor = (intent: ButtonIntent, disabled: boolean): keyof Palette =>
  intent === "destructive"
    ? disabled
      ? "fgMuted"
      : "onDanger"
    : intent === "primary"
      ? "onPrimary"
      : intent === "danger"
        ? "danger"
        : "fg";

export function Button({
  title,
  onPress,
  intent = "default",
  block,
  disabled = false,
  icon: Icon,
  className,
  labelClassName,
}: {
  title: string;
  onPress: () => void;
  intent?: ButtonIntent;
  block?: boolean;
  disabled?: boolean;
  icon?: LucideIcon;
  className?: string;
  labelClassName?: string;
}) {
  const palette = usePalette();
  const b = button({ intent, block, disabled });
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      onPress={onPress}
      disabled={disabled}
      className={b.root({ class: ["min-h-11 flex-row gap-2", className] })}
    >
      {Icon && <Icon size={18} strokeWidth={2.4} color={palette[iconColor(intent, disabled)]} />}
      <Text className={b.label({ class: labelClassName })}>{title}</Text>
    </Pressable>
  );
}
