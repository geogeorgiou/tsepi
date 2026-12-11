import { useTsepiActions } from "@tsepi/core/react";
import { FALLBACK_LANGUAGE, I18nProvider, type Language, useT } from "@tsepi/i18n";
import { useState } from "react";
import { View } from "react-native";
import { Button } from "#shared/components/Button";
import { Card } from "#shared/components/Card";
import { H1 } from "#shared/components/H1";
import { LanguageList } from "#shared/components/LanguageList";
import { Mark } from "#shared/components/Mark";
import { Muted } from "#shared/components/Muted";
import { PrivacyLink } from "#shared/components/PrivacyLink";
import { PrivacyPolicy } from "#shared/components/PrivacyPolicy";
import { Sheet } from "#shared/components/Sheet";

export function LanguageScreen() {
  const [picked, setPicked] = useState<Language>(FALLBACK_LANGUAGE);
  return (
    <I18nProvider language={picked}>
      <LanguageForm picked={picked} onPick={setPicked} />
    </I18nProvider>
  );
}

function LanguageForm({ picked, onPick }: { picked: Language; onPick: (l: Language) => void }) {
  const t = useT();
  const { setLanguage } = useTsepiActions();
  const [privacyOpen, setPrivacyOpen] = useState(false);
  return (
    <View className="flex-1 justify-center px-5">
      <Card className="gap-4 p-5">
        <Mark size={48} radius={24} />
        <View className="gap-1">
          <H1>{t("language.title")}</H1>
          <Muted>{t("language.body")}</Muted>
        </View>
        <LanguageList value={picked} onChange={onPick} />
        <Button
          title={t("language.continue")}
          intent="primary"
          onPress={() => setLanguage(picked)}
        />
        <PrivacyLink className="self-center" onPress={() => setPrivacyOpen(true)} />
      </Card>
      <Sheet open={privacyOpen} title={t("privacy.title")} onClose={() => setPrivacyOpen(false)}>
        <PrivacyPolicy />
      </Sheet>
    </View>
  );
}
