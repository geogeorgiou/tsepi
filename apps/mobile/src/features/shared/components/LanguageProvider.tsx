import { useTsepi } from "@tsepi/core/react";
import { FALLBACK_LANGUAGE, I18nProvider, isLanguage } from "@tsepi/i18n";
import type { ReactNode } from "react";

export function LanguageProvider({ children }: { children: ReactNode }) {
  const language = useTsepi((s) => s.language);
  return (
    <I18nProvider language={isLanguage(language) ? language : FALLBACK_LANGUAGE}>
      {children}
    </I18nProvider>
  );
}
