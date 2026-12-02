import { useTsepiActions } from "@tsepi/core/react";
import { languageOption, useLanguage, useT } from "@tsepi/i18n";
import { useState } from "react";
import { Pressable, Text } from "react-native";
import { Glass } from "#shared/components/Glass";
import { LanguageList } from "#shared/components/LanguageList";
import { Sheet } from "#shared/components/Sheet";

export function LanguageButton() {
  const t = useT();
  const language = useLanguage();
  const { setLanguage } = useTsepiActions();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("language.current", { name: languageOption(language).nativeName })}
        onPress={() => setOpen(true)}
        className="active:opacity-80"
      >
        <Glass radius="full" className="h-11 min-w-11 items-center justify-center px-2">
          <Text className="text-sm font-bold tracking-[0.04em] text-fg">
            {languageOption(language).shortName}
          </Text>
        </Glass>
      </Pressable>

      <Sheet open={open} title={t("language.picker")} onClose={() => setOpen(false)}>
        <LanguageList
          value={language}
          onChange={(next) => {
            setLanguage(next);
            setOpen(false);
          }}
        />
      </Sheet>
    </>
  );
}
