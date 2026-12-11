import { useTsepiActions } from "@tsepi/core/react";
import { FALLBACK_LANGUAGE, I18nProvider, type Language, useT } from "@tsepi/i18n";
import { text } from "@tsepi/theme/recipes";
import { useState } from "react";
import { Button } from "#shared/components/Button";
import { Glass } from "#shared/components/Glass";
import { LanguageList } from "#shared/components/LanguageList";
import { Mark } from "#shared/components/Mark";
import { privacyHref } from "#shared/utils/routes";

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
  return (
    <main className="flex min-h-dvh items-center justify-center p-4">
      <Glass
        as="form"
        aria-labelledby="language-heading"
        className="w-full max-w-[400px] gap-4 p-6"
        onSubmit={(e) => {
          e.preventDefault();
          setLanguage(picked);
        }}
      >
        <Mark size={48} radius={24} />
        <div className="flex flex-col gap-1">
          <h1 id="language-heading" className={text({ variant: "title" })}>
            {t("language.title")}
          </h1>
          <p className={text({ variant: "muted" })}>{t("language.body")}</p>
        </div>
        <LanguageList value={picked} onChange={onPick} />
        <Button intent="primary" type="submit" block>
          {t("language.continue")}
        </Button>
        <a
          href={privacyHref(picked)}
          className={text({ variant: "link", class: "self-center text-sm" })}
        >
          {t("privacy.link")}
        </a>
      </Glass>
    </main>
  );
}
