import { useLanguage, useT } from "@tsepi/i18n";
import { cn, text } from "@tsepi/theme/recipes";
import { Linking, Pressable, Text } from "react-native";
import { privacyUrl } from "../utils/privacy";

export function PrivacyLink({ className }: { className?: string }) {
  const t = useT();
  const language = useLanguage();
  return (
    <Pressable
      accessibilityRole="link"
      onPress={() => void Linking.openURL(privacyUrl(language))}
      hitSlop={8}
      className={cn("min-h-11 justify-center active:opacity-70", className)}
    >
      <Text className={text({ variant: "link", class: "text-sm" })}>{t("privacy.link")}</Text>
    </Pressable>
  );
}
