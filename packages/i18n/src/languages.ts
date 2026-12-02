import { type FlagArt, flags } from "./flags";
import { el } from "./locales/el";
import { en } from "./locales/en";

export const resources = {
  en: { translation: en },
  el: { translation: el },
} as const;

export type Language = keyof typeof resources;

export const FALLBACK_LANGUAGE: Language = "en";

export interface LanguageOption {
  code: Language;
  nativeName: string;
  shortName: string;
  flag: FlagArt;
}

export const supportedLanguages: readonly LanguageOption[] = [
  { code: "en", nativeName: "English", shortName: "EN", flag: flags.en },
  { code: "el", nativeName: "Ελληνικά", shortName: "ΕΛ", flag: flags.el },
];

export const isLanguage = (value: unknown): value is Language =>
  typeof value === "string" && Object.hasOwn(resources, value);

export const languageOption = (code: Language): LanguageOption =>
  supportedLanguages.find((l) => l.code === code) ?? supportedLanguages[0]!;
