import { useTsepiActions } from "@tsepi/core/react";
import { languageOption, useLanguage, useT } from "@tsepi/i18n";
import { X } from "lucide-react";
import { useRef } from "react";
import { Flag } from "#shared/components/Flag";
import { Glass } from "#shared/components/Glass";
import { LanguageList } from "#shared/components/LanguageList";

export function LanguageButton() {
  const dialog = useRef<HTMLDialogElement>(null);
  const t = useT();
  const language = useLanguage();
  const { setLanguage } = useTsepiActions();

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={t("language.current", { name: languageOption(language).nativeName })}
        onClick={() => dialog.current?.showModal()}
        className="flex size-11 items-center justify-center rounded-full border border-glass-border bg-glass hover:bg-glass-strong"
      >
        <Flag language={language} size={24} decorative />
      </button>

      <dialog
        ref={dialog}
        aria-labelledby="language-picker-heading"
        className="m-auto w-[min(360px,calc(100%-32px))] bg-transparent p-0 text-fg backdrop:bg-scrim"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <Glass strong className="gap-2 p-5 no-backdrop:bg-surface">
          <div className="flex items-center justify-between gap-3">
            <h2 id="language-picker-heading" className="text-lg font-bold">
              {t("language.picker")}
            </h2>
            <button
              type="button"
              aria-label={t("common.close")}
              className="flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-glass"
              onClick={() => dialog.current?.close()}
            >
              <X size={20} strokeWidth={2.4} aria-hidden="true" />
            </button>
          </div>
          <LanguageList
            value={language}
            onChange={(next) => {
              setLanguage(next);
              dialog.current?.close();
            }}
          />
        </Glass>
      </dialog>
    </>
  );
}
