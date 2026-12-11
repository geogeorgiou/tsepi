import { privacyPolicy } from "@tsepi/core";
import { useLanguage, useT } from "@tsepi/i18n";
import { cn, text } from "@tsepi/theme/recipes";
import type { ReactNode } from "react";
import { Linking, Text, View } from "react-native";

const { developer, contactEmail, lastUpdated, sections } = privacyPolicy;

export function PrivacyPolicy() {
  const t = useT();
  const language = useLanguage();
  const date = new Intl.DateTimeFormat(language, { dateStyle: "long" }).format(
    new Date(`${lastUpdated}T00:00:00`),
  );

  return (
    <View className="gap-4">
      <Text className={text({ variant: "caption" })}>{t("privacy.lastUpdated", { date })}</Text>
      <Text className={text()}>{t("privacy.intro", { developer })}</Text>
      {sections.map((key) => (
        <Section key={key} title={t(`privacy.sections.${key}.title`)}>
          {t(`privacy.sections.${key}.body`)}
        </Section>
      ))}
      <Section title={t("privacy.sections.contact.title")}>
        {t("privacy.sections.contact.body")}{" "}
        <Text
          accessibilityRole="link"
          onPress={() => void Linking.openURL(`mailto:${contactEmail}`)}
          className={text({ variant: "link" })}
        >
          {contactEmail}
        </Text>
        .
      </Section>
    </View>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="gap-1.5">
      <Text accessibilityRole="header" className={text({ variant: "h2" })}>
        {title}
      </Text>
      <Text className={cn(text({ variant: "muted" }), "text-md")}>{children}</Text>
    </View>
  );
}
