import { useT } from "@tsepi/i18n";
import { cn, text } from "@tsepi/theme/recipes";
import { Pressable, Text } from "react-native";

export function PrivacyLink({ onPress, className }: { onPress: () => void; className?: string }) {
  const t = useT();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      hitSlop={8}
      className={cn("min-h-11 justify-center active:opacity-70", className)}
    >
      <Text className={text({ variant: "link", class: "text-sm" })}>{t("privacy.link")}</Text>
    </Pressable>
  );
}
