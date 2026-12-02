import { useTsepi } from "@tsepi/core/react";
import { FALLBACK_LANGUAGE, I18nProvider, isLanguage } from "@tsepi/i18n";
import { type ReactNode, useEffect } from "react";

export function LanguageProvider({ children }: { children: ReactNode }) {
  const saved = useTsepi((s) => s.language);
  const language = isLanguage(saved) ? saved : FALLBACK_LANGUAGE;
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);
  return <I18nProvider language={language}>{children}</I18nProvider>;
}
