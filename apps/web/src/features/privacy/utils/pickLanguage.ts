import { FALLBACK_LANGUAGE, isLanguage, type Language } from "@tsepi/i18n";

export function pickLanguage(param: string | null, browser: readonly string[]): Language {
  if (isLanguage(param)) return param;
  for (const tag of browser) {
    const base = tag.toLowerCase().split("-")[0];
    if (isLanguage(base)) return base;
  }
  return FALLBACK_LANGUAGE;
}
