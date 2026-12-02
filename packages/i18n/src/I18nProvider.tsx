import { type ReactNode, useMemo } from "react";
import { I18nextProvider, useTranslation } from "react-i18next";
import { createI18n } from "./createI18n";
import { FALLBACK_LANGUAGE, isLanguage, type Language } from "./languages";
import { en } from "./locales/en";

export { Trans } from "react-i18next";

export function I18nProvider({ language, children }: { language: Language; children: ReactNode }) {
  const instance = useMemo(() => createI18n(language), [language]);
  return <I18nextProvider i18n={instance}>{children}</I18nextProvider>;
}

export function useT() {
  return useTranslation().t;
}

export function useLanguage(): Language {
  const { language } = useTranslation().i18n;
  return isLanguage(language) ? language : FALLBACK_LANGUAGE;
}

type BuiltInCategory = keyof typeof en.category.builtIn;

const BUILT_IN_CATEGORIES = Object.keys(en.category.builtIn) as BuiltInCategory[];

const isBuiltInCategory = (category: string): category is BuiltInCategory =>
  Object.hasOwn(en.category.builtIn, category);

export function useCategoryLabel(): (category: string) => string {
  const t = useT();
  return (category) => (isBuiltInCategory(category) ? t(`category.builtIn.${category}`) : category);
}

export function useCategoryId(): (typed: string) => string {
  const t = useT();
  return (typed) => {
    const needle = typed.trim().toLocaleLowerCase();
    const match = BUILT_IN_CATEGORIES.find(
      (id) => t(`category.builtIn.${id}`).toLocaleLowerCase() === needle,
    );
    return match ?? typed;
  };
}

export type Party = string | null;

export function useTransferText(): (tense: "paid" | "pays", from: Party, to: Party) => string {
  const t = useT();
  return (tense, from, to) => {
    const past = tense === "paid";
    if (from === null)
      return t(past ? "settlement.youPaid" : "settlement.youPay", { to: to ?? "" });
    if (to === null) return t(past ? "settlement.paidYou" : "settlement.paysYou", { from });
    return t(past ? "settlement.paid" : "settlement.pays", { from, to });
  };
}

export interface DeletedContents {
  expenseCount: number;
  settlementCount: number;
  memberCount: number;
}

export function useDeleteGroupBody(): (contents: DeletedContents) => string {
  const t = useT();
  return ({ expenseCount, settlementCount, memberCount }) => {
    const parts = {
      expenses: t("group.expenseCount", { count: expenseCount }),
      settlements: t("group.deleteDialog.settlements", { count: settlementCount }),
      people: t("group.deleteDialog.people", { count: memberCount }),
    };
    return settlementCount > 0
      ? t("group.deleteDialog.bodyWithSettlements", parts)
      : t("group.deleteDialog.body", parts);
  };
}
