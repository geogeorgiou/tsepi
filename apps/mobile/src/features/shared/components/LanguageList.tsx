import { type Language, supportedLanguages } from "@tsepi/i18n";
import { cn, text } from "@tsepi/theme/recipes";
import { Check } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { usePalette } from "../hooks/usePalette";
import { Flag } from "./Flag";

export function LanguageList({
  value,
  onChange,
}: {
  value: Language;
  onChange: (language: Language) => void;
}) {
  const palette = usePalette();
  return (
    <View accessibilityRole="radiogroup" className="gap-1">
      {supportedLanguages.map((l) => {
        const checked = l.code === value;
        return (
          <Pressable
            key={l.code}
            accessibilityRole="radio"
            accessibilityLabel={l.nativeName}
            accessibilityState={{ checked }}
            onPress={() => onChange(l.code)}
            className={cn(
              "min-h-14 flex-row items-center gap-3 rounded-lg px-3 active:opacity-80",
              checked && "bg-primary-soft",
            )}
          >
            <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
              <Flag language={l.code} size={28} />
            </View>
            <Text className={text({ variant: "strong", class: "flex-1" })}>{l.nativeName}</Text>
            {checked && <Check size={20} strokeWidth={2.6} color={palette.primary} />}
          </Pressable>
        );
      })}
    </View>
  );
}
